export default function FormField({
  name,
  label,
  error,
  value,
  onChange,
  type = "text",
  children,
  ...props
}) {
  const common = {
    id: name,
    name,
    value,
    onChange,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${name}-error` : undefined,
    ...props,
  };
  return (
    <div className="form-field">
      <label htmlFor={name}>{label}</label>
      {type === "select" ? (
        <select {...common}>{children}</select>
      ) : type === "textarea" ? (
        <textarea {...common} rows={4} />
      ) : (
        <input {...common} type={type} />
      )}
      {error && (
        <span id={`${name}-error`} className="field-error">
          {error}
        </span>
      )}
    </div>
  );
}
