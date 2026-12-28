export function LanguageSwitcher({
  lang = "en",
  onChange,
  frDisabled = true,
}) {
  const handleClick = () => {
    if (frDisabled) return;
    onChange?.(lang === "en" ? "fr" : "en");
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Language: English"
      title="English"
      className="has-text-link"
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "0.4rem 0.65rem",
        borderRadius: "0.5rem",
        border: "1.5px solid #38bdf8",
        fontSize: "0.9rem",
        fontWeight: 700,
        letterSpacing: "0.05em",
        cursor: "pointer",
      }}
    >
      {lang.toUpperCase()}
    </button>
  );
}
