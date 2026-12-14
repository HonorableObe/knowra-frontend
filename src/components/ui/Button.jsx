import { Link } from "react-router-dom";
import Spinner from "./Spinner";

// variant: primary | secondary | ghost    size: md | sm
export default function Button({
  as, to, href, variant = "primary", size = "md", loading = false, block = false,
  children, className = "", disabled, ...rest
}) {
  const cls = `btn btn-${variant} btn-${size} ${block ? "btn-block" : ""} ${className}`;
  if (to) return <Link to={to} className={cls} {...rest}>{children}</Link>;
  if (href) return <a href={href} className={cls} {...rest}>{children}</a>;
  return (
    <button className={cls} disabled={disabled || loading} {...rest}>
      {loading && <Spinner size={16} />}
      {children}
    </button>
  );
}
