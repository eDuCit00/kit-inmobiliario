import Link from "next/link";

export default function HomePage() {
  return (
    <>
      <h1 className="text-3xl font-semibold">Kit de Ventas Inmobiliario</h1>
      <p>Publica tus propiedades, comparte tu catálogo y genera textos de venta desde el celular.</p>
      <Link className="underline" href="/login">
        Ingresar o crear cuenta
      </Link>
    </>
  );
}
