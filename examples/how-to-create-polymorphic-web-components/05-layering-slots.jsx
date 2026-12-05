import Link from "next/link";

export default function TabNavigation({ sections }) {
  return (
    <my-tabs>
      {sections.map(({ title, path }) => (
        <my-tab key={path}>
          <Link slot="button" href={path}>
            {title}
          </Link>
        </my-tab>
      ))}
    </my-tabs>
  );
}
