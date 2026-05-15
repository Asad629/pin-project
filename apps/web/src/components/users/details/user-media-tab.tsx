"use client";

import { MediaGrid } from "@/components/shared/media/media-grid";
import { useUserMedia } from "@/components/users/hooks/use-users";
import { useEffect, useRef } from "react";

interface UserMediaTabProps {
  user: {
    id: string;
    firstName: string;
    lastName: string;
  };
}

export function UserMediaTab({ user }: UserMediaTabProps) {
  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useUserMedia(user.id);

  const loadMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 },
    );

    const currentRef = loadMoreRef.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const media = data?.pages.flatMap((page) => page.data) || [];

  return (
    <MediaGrid
      media={media}
      isLoading={isLoading}
      loadMoreRef={loadMoreRef}
      isFetchingNextPage={isFetchingNextPage}
    />
  );
}
