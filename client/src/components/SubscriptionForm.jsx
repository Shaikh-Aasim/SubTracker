import { useState } from "react";
import "./SubscriptionForm.css";

const EMPTY_FORM = {
  serviceName: "",
  cost: "",
  billingCycle: "Monthly",
  nextRenewalDate: "",
};

function todayIso() {
  const d = new Date();
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}

export default function SubscriptionForm({ onAdd, submitting }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);

  function validate() {
    const errors = {};
    if (!form.serviceName.trim()) errors.serviceName = "Enter a service name.";

    const numericCost = Number(form.cost);
    if (form.cost === "" || Number.isNaN(numericCost)) {
      errors.cost = "Enter a cost.";
    } else if (numericCost <= 0) {
      errors.cost = "Cost must be greater than zero.";
    }

    if (!form.nextRenewalDate) errors.nextRenewalDate = "Choose a renewal date.";

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError(null);
    if (!validate()) return;

    try {
      await onAdd({
        serviceName: form.serviceName.trim(),
        cost: Number(form.cost),
        billingCycle: form.billingCycle,
        nextRenewalDate: form.nextRenewalDate,
      });
      setForm(EMPTY_FORM);
      setFieldErrors({});
    } catch (err) {
      setFormError(err.message || "Could not add subscription. Please try again.");
    }
  }

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
    if (fieldErrors[field]) setFieldErrors((fe) => ({ ...fe, [field]: undefined }));
  }

  return (
    <form className="sub-form" onSubmit={handleSubmit} noValidate>
      <div className="sub-form__grid">
        <label className="field">
          <span className="field__label">Service name</span>
          <input
            type="text"
            placeholder="e.g. Netflix"
            value={form.serviceName}
            onChange={(e) => update("serviceName", e.target.value)}
            className={fieldErrors.serviceName ? "has-error" : ""}
            aria-invalid={Boolean(fieldErrors.serviceName)}
          />
          {fieldErrors.serviceName && <span className="field__error">{fieldErrors.serviceName}</span>}
        </label>

        <label className="field">
          <span className="field__label">Cost</span>
          <div className={`currency-input ${fieldErrors.cost ? "has-error" : ""}`}>
            <span className="currency-input__prefix">$</span>
            <input
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={form.cost}
              onChange={(e) => update("cost", e.target.value)}
              aria-invalid={Boolean(fieldErrors.cost)}
            />
          </div>
          {fieldErrors.cost && <span className="field__error">{fieldErrors.cost}</span>}
        </label>

        <label className="field">
          <span className="field__label">Billing cycle</span>
          <select value={form.billingCycle} onChange={(e) => update("billingCycle", e.target.value)}>
            <option value="Monthly">Monthly</option>
            <option value="Yearly">Yearly</option>
          </select>
        </label>

        <label className="field">
          <span className="field__label">Next renewal date</span>
          <input
            type="date"
            value={form.nextRenewalDate}
            min={todayIso()}
            onChange={(e) => update("nextRenewalDate", e.target.value)}
            className={fieldErrors.nextRenewalDate ? "has-error" : ""}
            aria-invalid={Boolean(fieldErrors.nextRenewalDate)}
          />
          {fieldErrors.nextRenewalDate && <span className="field__error">{fieldErrors.nextRenewalDate}</span>}
        </label>

        <button type="submit" className="btn-add" disabled={submitting}>
          {submitting ? "Adding…" : "Add subscription"}
        </button>
      </div>
      {formError && <div className="sub-form__error">{formError}</div>}
    </form>
  );
}
