import AnimalDetailClient from "./AnimalDetailClient";

export function generateStaticParams() {
  return [
    { id: "Q-0001" },
    { id: "Q-0002" },
    { id: "Q-0102" },
  ];
}

export default function AnimalDetailsPage() {
  return <AnimalDetailClient />;
}
