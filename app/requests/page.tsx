"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db, useUser } from "@/lib/firebase";
import { partTypeLabel } from "@/lib/partTypes";
import { skillLabel } from "@/lib/skills";
import type { Offer, Post, UserProfile } from "@/lib/types";
import { Badge, Card, primaryBtn, timeAgo } from "@/components/shell/ui";

function postTypeLabel(post: Post): string {
  if (post.type === "service") return `Service · ${skillLabel(post.skill)}`;
  if (post.type === "part") return `Part · ${partTypeLabel(post.partType)}`;
  return "Question";
}

function statusBadge(status: Post["status"]) {
  if (status === "assigned") return <Badge tone="green">Assigned</Badge>;
  if (status === "closed") return <Badge>Closed</Badge>;
  return <Badge>Open</Badge>;
}

function truncateText(text: string, max = 100): string {
  const trimmed = text.trim();
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max).trimEnd()}…`;
}

export default function RequestsPage() {
  const { loading, authUser, profile } = useUser();
  if (loading) return null;
  if (!authUser) return <p className="py-10 text-foreground/70">Sign in to see your requests.</p>;
  if (!profile) return null;
  return <MyRequestsList key={profile.uid} profile={profile} />;
}

function MyRequestsList({ profile }: { profile: UserProfile }) {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [offerCounts, setOfferCounts] = useState<Record<string, number>>({});
  const [error, setError] = useState("");

  useEffect(() => {
    const q = query(collection(db, "posts"), where("authorId", "==", profile.uid));
    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Post);
        list.sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
        setError("");
        setPosts(list);
      },
      (e) => setError(e.message),
    );
  }, [profile.uid]);

  useEffect(() => {
    const q = query(collection(db, "offers"), where("postAuthorId", "==", profile.uid));
    return onSnapshot(
      q,
      (snap) => {
        const counts: Record<string, number> = {};
        for (const d of snap.docs) {
          const offer = d.data() as Offer;
          counts[offer.postId] = (counts[offer.postId] ?? 0) + 1;
        }
        setOfferCounts(counts);
      },
      (e) => setError((prev) => prev || e.message),
    );
  }, [profile.uid]);

  const emptyHref = profile.role === "rider" ? "/post/new" : "/post/new?type=question";
  const emptyLabel = profile.role === "rider" ? "Post a need" : "Ask a question";

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold">My requests</h1>

      {error && <p className="break-all text-sm text-red-600">{error}</p>}
      {posts === null && !error && <p className="text-foreground/60">Loading…</p>}

      {posts?.length === 0 && (
        <Card className="space-y-3">
          <p className="text-foreground/70">You haven&apos;t posted anything yet.</p>
          <Link href={emptyHref} className={`inline-block ${primaryBtn}`}>
            {emptyLabel}
          </Link>
        </Card>
      )}

      <div className="space-y-3">
        {posts?.map((post) => {
          const offers = offerCounts[post.id] ?? 0;
          const replies = post.replyCount ?? 0;
          const activityText =
            post.type === "service"
              ? offers === 0
                ? "No offers yet"
                : `${offers} ${offers === 1 ? "offer" : "offers"}`
              : `${replies} ${replies === 1 ? "reply" : "replies"}`;

          return (
            <Link key={post.id} href={`/posts/${post.id}`} className="block">
              <Card className="transition hover:border-orange-600/50">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="orange">{postTypeLabel(post)}</Badge>
                  {statusBadge(post.status)}
                  <span className="ml-auto text-xs font-medium text-foreground/70">{activityText}</span>
                </div>
                <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="font-medium">{post.bikeLabel}</span>
                  <span className="text-sm text-foreground/50">
                    · {post.city} · {timeAgo(post.createdAt?.toDate())}
                  </span>
                </div>
                <p className="mt-2 text-sm text-foreground/80">{truncateText(post.text, 100)}</p>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
