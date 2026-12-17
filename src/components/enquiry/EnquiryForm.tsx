"use client";

import { useState } from "react";
import { enquiryForm } from "@/content/enquiry";
import { siteConfig } from "@/lib/site";

type Field = "name" | "phone" | "email" | "type";
type Values = Record<Field, string>;
type Errors = Partial<Record<Field, string>>;

const empty: Values = { name: "", phone: "", email: "", type: "" };

function validate({ name, phone, email, type }: Values): Errors {
  const errors: Errors = {};
  const digits = phone.replace(/\D/g, "").length;
  if (name.trim().length < 2) errors.name = "Enter your name.";
  if (!/^\+?[\d\s()-]+$/.test(phone.trim()) || digits < 10 || digits > 15) {
    errors.phone = "Enter a phone number with 10 to 15 digits.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) errors.email = "Enter a valid email address.";
  if (!type) errors.type = "Choose an enquiry type.";
  return errors;
}

const inputs = [
  { id: "name", label: "Name", type: "text", autoComplete: "name" },
  { id: "phone", label: "Phone Number", type: "tel", autoComplete: "tel" },
  { id: "email", label: "Email Address", type: "email", autoComplete: "email" },
] as const;

const control =
  "mt-1.5 block min-h-12 w-full rounded-none border border-ink/45 bg-paper px-4 text-base text-ink aria-invalid:border-2 aria-invalid:border-accent-strong";

/**
 * Validates in the browser only. There is no submission backend: a valid form
 * says plainly that nothing was sent. The controls carry no `name`, so details
 * never reach a URL even if the page is submitted before hydration.
 */
export function EnquiryForm() {
  const [values, setValues] = useState<Values>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [checked, setChecked] = useState(false);
  const { enquiryFormUrl } = siteConfig;

  const change = (field: Field, value: string) => {
    const next = { ...values, [field]: value };
    setValues(next);
    setChecked(false);
    // Clear a message as soon as it is resolved; never add one while typing.
    if (errors[field] && !validate(next)[field]) setErrors({ ...errors, [field]: undefined });
  };

  const submit = (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    const first = (["name", "phone", "email", "type"] as const).find((field) => found[field]);
    setChecked(!first);
    if (first) event.currentTarget.querySelector<HTMLElement>(`#enquiry-${first}`)?.focus();
  };

  const describe = (field: Field) => ({
    id: `enquiry-${field}`,
    required: true,
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `enquiry-${field}-error` : undefined,
  });

  const message = (field: Field) =>
    errors[field] && (
      <p id={`enquiry-${field}-error`} className="mt-2 text-sm font-semibold text-accent-strong">
        {errors[field]}
      </p>
    );

  return (
    <form noValidate method="post" onSubmit={submit} className="mt-5 grid gap-x-4 gap-y-4 sm:grid-cols-2">
      {!enquiryFormUrl && (
        <p id="enquiry-offline" className="border-l-2 border-highlight pl-4 text-sm leading-6 sm:col-span-2">
          {enquiryForm.offline}
        </p>
      )}
      {inputs.map((input) => (
        <div key={input.id}>
          <label htmlFor={`enquiry-${input.id}`} className="text-sm font-semibold">
            {input.label}
          </label>
          <input
            {...describe(input.id)}
            type={input.type}
            autoComplete={input.autoComplete}
            value={values[input.id]}
            onChange={(event) => change(input.id, event.target.value)}
            className={control}
          />
          {message(input.id)}
        </div>
      ))}
      <div>
        <label htmlFor="enquiry-type" className="text-sm font-semibold">
          Enquiry Type
        </label>
        <select {...describe("type")} value={values.type} onChange={(event) => change("type", event.target.value)} className={control}>
          <option value="">Choose one</option>
          {enquiryForm.types.map((type) => (
            <option key={type}>{type}</option>
          ))}
        </select>
        {message("type")}
      </div>
      <button type="submit" className="enq-button inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-3 px-8 text-sm font-semibold uppercase tracking-[0.16em] sm:col-span-2 sm:w-fit">
        {enquiryForm.submit}
        <span aria-hidden="true">→</span>
      </button>
      {/* Present before it is filled, so that the message is announced. */}
      <div role="status" className="sm:col-span-2">
        {checked && (
          <div className="border border-accent-strong p-4 text-sm leading-6">
            <p className="font-semibold">{enquiryForm.notSent}</p>
            {enquiryFormUrl ? (
              <a href={enquiryFormUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline">
                {enquiryForm.openForm}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              <p>{enquiryForm.offline}</p>
            )}
          </div>
        )}
      </div>
      <noscript>
        <p className="text-sm font-semibold sm:col-span-2">This form needs JavaScript.</p>
      </noscript>
    </form>
  );
}
