// Keeps page content centred with a sensible maximum width and side padding.
function Container({ children, className = "" }) {
  return (
    <div className={`mx-auto w-full max-w-6xl px-6 ${className}`}>
      {children}
    </div>
  );
}

export default Container;
