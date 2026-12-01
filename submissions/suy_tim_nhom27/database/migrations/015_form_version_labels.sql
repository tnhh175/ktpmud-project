-- Inherit storage and answer rules independently of the displayed version label.
BEGIN;
CREATE OR REPLACE FUNCTION fn_visit_value_guard()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  v_visit_status text;
  v_form_version_id uuid;
  v_form_contract text;
  v_form_is_v2 boolean;
  v_data_type text;
  v_min_val numeric;
  v_max_val numeric;
  v_storage_level varchar(24);
  v_in_form boolean;
BEGIN
  IF TG_OP = 'DELETE' THEN
    SELECT status::text INTO v_visit_status FROM visit WHERE id = OLD.visit_id;
    IF v_visit_status = 'confirmed' THEN
      RAISE EXCEPTION 'Cannot delete visit_value of confirmed visit %', OLD.visit_id
        USING ERRCODE = 'check_violation';
    END IF;
    RETURN OLD;
  END IF;

  SELECT v.status::text, fv.id,
         CASE
           WHEN fv.definition_overrides->>'_formContract' IN ('legacy', 'v1.2', 'v2')
             THEN fv.definition_overrides->>'_formContract'
           WHEN fv.version_label = 'v1.2' THEN 'v1.2'
           WHEN fv.version_label ~ '^v2[.][0-9]+$' THEN 'v2'
           ELSE 'legacy'
         END
  INTO v_visit_status, v_form_version_id, v_form_contract
  FROM visit v JOIN form_version fv ON fv.id = v.form_version_id WHERE v.id = NEW.visit_id;
  v_form_is_v2 := v_form_contract IS NOT DISTINCT FROM 'v2';

  IF v_visit_status = 'confirmed' THEN
    RAISE EXCEPTION 'Cannot modify visit_value of confirmed visit %', NEW.visit_id
      USING ERRCODE = 'check_violation';
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM form_field
    WHERE form_version_id = v_form_version_id
      AND field_definition_id = NEW.field_definition_id
  ) INTO v_in_form;

  IF NOT v_in_form AND NOT (
    v_form_contract IS NOT DISTINCT FROM 'v1.2'
    AND EXISTS (
      SELECT 1 FROM field_definition
      WHERE id = NEW.field_definition_id AND code IN ('diagnoses', 'medications', 'allergies')
    )
  ) THEN
    RAISE EXCEPTION 'Field % is not registered in visit form_version %', NEW.field_definition_id, v_form_version_id
      USING ERRCODE = 'check_violation';
  END IF;

  SELECT data_type::text, min_value, max_value, storage_level
  INTO v_data_type, v_min_val, v_max_val, v_storage_level
  FROM field_definition
  WHERE id = NEW.field_definition_id;

  IF EXISTS(SELECT 1 FROM field_definition WHERE id=NEW.field_definition_id AND code='di_ung_thuoc_can_quang') THEN
    SELECT COALESCE(definition_overrides->'di_ung_thuoc_can_quang'->>'storageLevel', v_storage_level)
    INTO v_storage_level FROM form_version WHERE id=v_form_version_id;
  END IF;

  -- Resolve storage/type from the pinned form, never mutate shared v1.x definitions.
  IF v_form_is_v2 THEN
    SELECT COALESCE(definition_overrides->fd.code->>'storageLevel',v_storage_level),
           COALESCE(definition_overrides->fd.code->>'dataType',v_data_type)
      INTO v_storage_level,v_data_type FROM form_version fv CROSS JOIN field_definition fd
      WHERE fv.id=v_form_version_id AND fd.id=NEW.field_definition_id;
  END IF;

  IF NEW.answer IS NOT NULL THEN
    IF NOT (v_form_contract IS NOT DISTINCT FROM 'v1.2' OR v_form_is_v2)
       OR (v_data_type = 'text' AND NOT v_form_is_v2)
       OR jsonb_typeof(NEW.answer) <> 'object'
       OR NEW.answer->>'value_state' IS DISTINCT FROM NEW.value_state::text
       OR NOT (NEW.answer ? 'value')
       OR num_nonnulls(NEW.value_num,NEW.value_text,NEW.value_bool,NEW.value_date,NEW.field_option_id,NEW.unit)<>0
       OR (NEW.value_state='unknown' AND NEW.answer->'value'<>'null'::jsonb)
    THEN RAISE EXCEPTION 'Invalid structured visit answer' USING ERRCODE='check_violation'; END IF;
    RETURN NEW;
  END IF;

  IF NEW.value_state='unknown' AND NEW.unknown_reason IS NOT NULL
     AND EXISTS(SELECT 1 FROM field_definition WHERE id=NEW.field_definition_id AND code IN ('huyet_ap_tam_thu','huyet_ap_tam_truong'))
     AND num_nonnulls(NEW.value_num,NEW.value_text,NEW.value_bool,NEW.value_date,NEW.field_option_id,NEW.unit)=0 THEN
    RETURN NEW;
  END IF;

  IF v_storage_level IN ('orthostatic_bp', 'medication', 'allergy', 'lab_result', 'patient') THEN
    RAISE EXCEPTION 'Field % uses storage_level=% and cannot be stored in visit_value', NEW.field_definition_id, v_storage_level
      USING ERRCODE = 'check_violation';
  END IF;

  IF NEW.value_state = 'unknown' THEN
    IF num_nonnulls(NEW.value_num, NEW.value_text, NEW.value_bool, NEW.value_date, NEW.field_option_id) <> 0
       OR NEW.unit IS NOT NULL
    THEN
      RAISE EXCEPTION 'When value_state=unknown, all value columns and unit must be NULL'
        USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
  END IF;

  IF v_data_type = 'multi_choice' THEN
    IF num_nonnulls(NEW.value_num, NEW.value_text, NEW.value_bool, NEW.value_date, NEW.field_option_id) <> 0 THEN
      RAISE EXCEPTION 'multi_choice visit_value must store options in visit_value_option with NULL scalar columns'
        USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
  END IF;

  IF num_nonnulls(NEW.value_num, NEW.value_text, NEW.value_bool, NEW.value_date, NEW.field_option_id) <> 1 THEN
    RAISE EXCEPTION 'When value_state=answered for %, exactly one scalar value column must be non-NULL', v_data_type
      USING ERRCODE = 'check_violation';
  END IF;

  IF v_data_type = 'number' THEN
    IF NEW.value_num IS NULL THEN
      RAISE EXCEPTION 'data_type=number requires value_num' USING ERRCODE = 'check_violation';
    END IF;
    IF v_min_val IS NOT NULL AND NEW.value_num < v_min_val THEN
      RAISE EXCEPTION 'value_num % < min_value %', NEW.value_num, v_min_val USING ERRCODE = 'check_violation';
    END IF;
    IF v_max_val IS NOT NULL AND NEW.value_num > v_max_val THEN
      RAISE EXCEPTION 'value_num % > max_value %', NEW.value_num, v_max_val USING ERRCODE = 'check_violation';
    END IF;
  ELSIF v_data_type = 'integer' THEN
    IF NEW.value_num IS NULL OR NEW.value_num <> trunc(NEW.value_num) THEN
      RAISE EXCEPTION 'data_type=integer requires integer value_num' USING ERRCODE = 'check_violation';
    END IF;
    IF v_min_val IS NOT NULL AND NEW.value_num < v_min_val THEN
      RAISE EXCEPTION 'value_num % < min_value %', NEW.value_num, v_min_val USING ERRCODE = 'check_violation';
    END IF;
    IF v_max_val IS NOT NULL AND NEW.value_num > v_max_val THEN
      RAISE EXCEPTION 'value_num % > max_value %', NEW.value_num, v_max_val USING ERRCODE = 'check_violation';
    END IF;
  ELSIF v_data_type = 'text' THEN
    IF NEW.value_text IS NULL OR length(trim(NEW.value_text)) = 0 THEN
      RAISE EXCEPTION 'data_type=text requires non-empty value_text' USING ERRCODE = 'check_violation';
    END IF;
  ELSIF v_data_type = 'boolean' THEN
    IF NEW.value_bool IS NULL THEN
      RAISE EXCEPTION 'data_type=boolean requires value_bool' USING ERRCODE = 'check_violation';
    END IF;
  ELSIF v_data_type = 'date' THEN
    IF NEW.value_date IS NULL THEN
      RAISE EXCEPTION 'data_type=date requires value_date' USING ERRCODE = 'check_violation';
    END IF;
  ELSIF v_data_type = 'single_choice' THEN
    IF NEW.field_option_id IS NULL THEN
      RAISE EXCEPTION 'data_type=single_choice requires field_option_id' USING ERRCODE = 'check_violation';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;
COMMIT;
