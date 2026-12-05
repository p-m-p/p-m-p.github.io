import Script from "next/script";
import { listPosts } from "../db/posts";
import styles from "./posts.module.css";

export default async function Posts() {
  const posts = await listPosts();

  return (
    <div class={styles.posts}>
      <Script src="https://cdn.example/ds/esm/card.js" />

      {posts.map((post) => (
        <my-card className={styles.post} key={post.id}>
          <h2 slot="title">{post.title}</h2>
          <p slot="content">{post.summary}</p>
          <a slot="action" href={post.url}>
            Read more...
          </a>
        </my-card>
      ))}
    </div>
  );
}
