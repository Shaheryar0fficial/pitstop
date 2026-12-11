"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { collection, doc, getDoc, onSnapshot, query, where } from "firebase/firestore";
import { db, useUser } from "@/lib/firebase";
import { skillLabel } from "@/lib/skills";
import type { Offer, Post } from "@/lib/types";
import { Badge, Card, timeAgo } from "@/components/shell/ui";

type JobStatus = "approved" | "waiting" | "not_chosen";

const JOB_RANK: Record<JobStatus, number> = {
  approved: 0,
  waiting: 1,
  not_chosen: 2,
};

function getJobStatus(offer: Offer, post: Post | null | undefined): JobStatus {
  if (offer.status === "approved") return "approved";
  if (offer.status === "declined") return "not_chosen";
  if (post === undefined || post?.status === "open") return "waiting";
  return "not_chosen";
}

function jobStatusBadge(status: JobStatus) {
  if (status === "approved") return <Badge tone="green">Approved: open to WhatsApp the rider</Badge>;
  if (status === "waiting") return <Badge>Waiting for the rider</Badge>;
  return <Badge>Not chosen</Badge>;
}

function postStatusBadge(status: Post["status"]) {
  if (status === "assigned") return <Badge tone="green">Assigned</Badge>;
  if (status === "closed") return <Badge>Closed</Badge>;
  return <Badge>Open</Badge>;
}

export default function JobsPage() {
  const { loading, authUser, profile } = useUser();
  if (loading) return null;
  if (!authUser) return <p className="py-10 text-foreground/70">Sign in to see your jobs.</p>;
  if (!profile) return null;
  if (profile.role !== "provider") return <p className="py-10 text-foreground/70">My jobs is for mechanics.</p>;
  return <ProviderJobs key={profile.uid} uid={profile.uid} />;
}

function ProviderJobs({ uid }: { uid: string }) {
  const [offers, setOffers] = useState<Offer[] | null>(null);
  const [postsById, setPostsById] = useState<Record<string, Post | null>>({});
  const [error, setError] = useState("");
  const fetchedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const q = query(collection(db, "offers"), where("providerId", "==", uid));
    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Offer);
        list.sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
        setError("");
        setOffers(list);
      },
      (e) => setError(e.message),
    );
  }, [uid]);

  useEffect(() => {
    if (!offers) return;
    for (const offer of offers) {
      if (fetchedRef.current.has(offer.postId)) continue;
      fetchedRef.current.add(offer.postId);
      getDoc(doc(db, "posts", offer.postId))
        .then((snap) => {
          const post = snap.exists() ? ({ id: snap.id, ...snap.data() } as Post) : null;
          setPostsById((prev) => ({ ...prev, [offer.postId]: post }));
        })
        .catch(() => {
          setPostsById((prev) => ({ ...prev, [offer.postId]: null }));
        });
    }
  }, [offers]);

  const sortedOffers = offers
    ? [...offers].sort((a, b) => {
        const rankDiff =
          JOB_RANK[getJobStatus(a, postsById[a.postId])] -
          JOB_RANK[getJobStatus(b, postsById[b.postId])];
        if (rankDiff !== 0) return rankDiff;
        return (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0);
      })
    : null;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold">My jobs</h1>

      {error && <p className="break-all text-sm text-red-600">{error}</p>}
      {sortedOffers === null && !error && <p className="text-foreground/60">Loading…</p>}

      {sortedOffers?.length === 0 && (
        <Card className="text-foreground/70">
          No offers yet. New requests for your skills appear in your{" "}
          <Link href="/inbox" className="text-orange-600 underline">
            Inbox
          </Link>
          .
        </Card>
      )}

      <div className="space-y-3">
        {sortedOffers?.map((offer) => {
          const post = postsById[offer.postId];
          const jobStatus = getJobStatus(offer, post);

          return (
            <Link key={offer.id} href={`/posts/${offer.postId}`} className="block">
              <Card
                className={`transition hover:border-orange-600/50 ${
                  jobStatus === "approved" ? "border-green-600/50" : ""
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  {jobStatusBadge(jobStatus)}
                  {post ? (
                    <>
                      <Badge tone="orange">{skillLabel(post.skill)}</Badge>
                      {postStatusBadge(post.status)}
                    </>
                  ) : null}
                </div>

                <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  {post === undefined ? (
                    <span className="text-sm text-foreground/50">Loading request…</span>
                  ) : post === null ? (
                    <span className="text-sm text-foreground/60">Request unavailable</span>
                  ) : (
                    <>
                      <span className="font-medium">{post.bikeLabel}</span>
                      <span className="text-sm text-foreground/50">· {post.city}</span>
                    </>
                  )}
                </div>

                <p className="mt-1 text-sm text-foreground/70">
                  Rs. {offer.priceEstimate.toLocaleString()} · {offer.when} · {timeAgo(offer.createdAt?.toDate())}
                </p>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
