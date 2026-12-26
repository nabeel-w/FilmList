import Link from "next/link";

export default function NotFound() {
  return (
    <section className="space-y-6 py-16 text-center">
      <h1 className="head_text">Nothing here</h1>
      <p className="text-lg text-gray-600">This page or title does not exist.</p>
      <Link href="/" className="black_btn mx-auto w-fit">
        Back to the home page
      </Link>
    </section>
  );
}
