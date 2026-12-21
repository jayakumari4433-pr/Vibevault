import { listPosts } from "@/lib/blog";
import { PageHeader } from "@/components/admin/ui";
import { BlogManager } from "@/components/admin/BlogManager";

export const dynamic = "force-dynamic";

export default async function AdminBlogPage() {
  const posts = await listPosts();
  return (
    <div>
      <PageHeader title="Journal / Blog" sub="Write stories and styling tips. Published posts show at /blog." />
      <BlogManager posts={posts} />
    </div>
  );
}
