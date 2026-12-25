/** A form problem in plain words, read out by screen readers when it appears. */
export function FormError({ children }: { children: string }) {
  return <p className="vauth__error" role="alert">{children}</p>;
}
