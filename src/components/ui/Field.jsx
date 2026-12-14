import { forwardRef, useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

const Field = forwardRef(function Field(
  { label, error, hint, type = "text", className = "", ...rest }, ref
) {
  const id = useId();
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  return (
    <div className={`field ${className}`}>
      {label && <label htmlFor={id}>{label}</label>}
      <div className={`input-wrap ${error ? "has-error" : ""}`}>
        <input
          id={id}
          ref={ref}
          type={isPassword && show ? "text" : type}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : undefined}
          {...rest}
        />
        {isPassword && (
          <button type="button" className="input-icon" onClick={() => setShow((s) => !s)}
            aria-label={show ? "Hide password" : "Show password"}>
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
      {error ? <p id={`${id}-err`} className="field-error" role="alert">{error}</p>
             : hint ? <p className="field-hint">{hint}</p> : null}
    </div>
  );
});
export default Field;
