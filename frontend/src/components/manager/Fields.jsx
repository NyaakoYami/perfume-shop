// Buổi 13: ô nhập dùng chung cho các form quản lý (nhãn bọc ô, gợi ý bên dưới).
const Field = ({ label, hint, children }) => (
  <label className="field">
    <span>{label}</span>
    {children}
    {hint && <small>{hint}</small>}
  </label>
);

const TextField = ({ label, hint, ...props }) => (
  <Field label={label} hint={hint}><input {...props} /></Field>
);

const TextArea = ({ label, hint, ...props }) => (
  <Field label={label} hint={hint}><textarea {...props} /></Field>
);

const SelectField = ({ label, hint, options, ...props }) => (
  <Field label={label} hint={hint}>
    <select {...props}>
      {options.map((option) => (
        <option key={option.value} value={option.value}>{option.label}</option>
      ))}
    </select>
  </Field>
);

export { Field, TextField, TextArea, SelectField };
