import { Card, CardDescription, CardHeader, CardTitle } from "@kimak/ui-react";

const posts = [
  { slug: "release-notes", title: "Release notes", summary: "What changed in version 2.0." },
  { slug: "migration", title: "Migration guide", summary: "Move from version 1 in ten minutes." },
];

export default function CardArticle() {
  return (
    <ul className="grid w-full gap-4 sm:grid-cols-2">
      {posts.map((post) => (
        <li key={post.slug}>
          <Card render={<article />}>
            <CardHeader>
              <CardTitle render={<h4 />}>
                <a href={`#${post.slug}`} className="hover:underline">
                  {post.title}
                </a>
              </CardTitle>
              <CardDescription>{post.summary}</CardDescription>
            </CardHeader>
          </Card>
        </li>
      ))}
    </ul>
  );
}
