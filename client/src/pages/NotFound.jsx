import { Link } from "react-router-dom";

function NotFound() {
  return (
    <main className="px-6 py-16 text-center">
      <h1 className="font-display text-4xl font-semibold">Page not found</h1>
      <p className="mx-auto mt-4 max-w-md text-lg">
        That page doesn't exist.
      </p>
      <Link
        to="/"
        className="mt-8 inline-block rounded-full bg-sage-dark px-8 py-3 font-medium text-warm-white transition hover:bg-brown"
      >
        Back to Home
      </Link>
    </main>
  );
}

export default NotFound;
