/* Re-mounts on every admin navigation, so each page eases in (admin-theme.css). */
export default function AdminTemplate({ children }: { children: React.ReactNode }) {
  return <div className="admin-x__page">{children}</div>;
}
