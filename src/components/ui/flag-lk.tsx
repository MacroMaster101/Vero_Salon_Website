/** Sri Lanka's flag, simplified for small sizes. Drawn here because Windows shows flag emoji as letters. */
export function FlagLk() {
  return (
    <svg className="flag-lk" viewBox="0 0 28 18" width="1.5rem" height="1rem" aria-hidden="true" focusable="false">
      <rect width="28" height="18" fill="#FFB700" />
      <rect x="1.2" y="1.2" width="3.6" height="15.6" fill="#005F56" />
      <rect x="4.8" y="1.2" width="3.6" height="15.6" fill="#DF7500" />
      <rect x="9.8" y="1.2" width="17" height="15.6" fill="#8D2029" />
      <g fill="#FFB700">
        <path d="M13.9 4.1c1.4-.6 2.9 0 3.2 1.5l.3 1.4h3.9c1.2 0 1.9-.6 1.7-1.5-.1-.6-.9-.7-1.1-.2l-.7-.3c.4-1.3 2.4-1 2.6.4.2 1.200-.4 2-1.300 2.400.5 1 .4 1.900.1 2.800l.5 3.400h-1.500l-.5-2.700-.7 2.700h-1.500l.7-3.600h-2.600l.2 3.600h-1.500l-.7-3.700c-.8-.4-1.200-1-1.300-1.800l-1.100.3-.1-1 1.200-.6-.9-.6c-.5-.9-.1-2 1.100-2.500z" />
        <path d="M11.900 3.200h.8v7h-.8z" />
        <path d="M11.300 8h2v.8h-2z" />
        <circle cx="10.900" cy="2.300" r=".7" /><circle cx="25.700" cy="2.300" r=".7" />
        <circle cx="10.900" cy="15.700" r=".7" /><circle cx="25.700" cy="15.700" r=".7" />
      </g>
    </svg>
  );
}
