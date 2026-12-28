function FeatureCard({
  title,
  description
}: {
  title: string;
  description: string;
}) {
  return (
    <article className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
      <h3 className="text-xl font-bold">{title}</h3>
      <p className="mt-3 leading-relaxed text-gray-600">{description}</p>
    </article>
  );
}

export default FeatureCard;
