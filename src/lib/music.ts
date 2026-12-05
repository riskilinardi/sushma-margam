import { useEffect, useState, useSyncExternalStore } from "react";
import { event } from "@/content/event";
import { getSupabase } from "./client";

export type Track = {
  path: string;
  url: string;
  title: string;
  artist: string;
};

const BUCKET = "music";

type StageSettings = {
  music_path: string | null;
  music_title: string | null;
  music_artist: string | null;
  show_on: boolean;
};

function trackFrom(settings: StageSettings): Track | null {
  if (!settings.music_path) return null;
  return {
    path: settings.music_path,
    url: `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${settings.music_path}`,
    title: settings.music_title ?? "",
    artist: settings.music_artist ?? "",
  };
}

// The music chosen in /admin, if any, and whether the show switch is on,
// kept live. The track is null until it loads, and if there is none.
export function useStage() {
  const [track, setTrack] = useState<Track | null>(null);
  const [showOn, setShowOn] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let stop: (() => void) | undefined;

    function apply(settings: StageSettings) {
      setTrack(trackFrom(settings));
      setShowOn(settings.show_on);
    }

    getSupabase().then((supabase) => {
      if (cancelled) return;
      supabase
        .from("settings")
        .select("music_path, music_title, music_artist, show_on")
        .single<StageSettings>()
        .then(({ data }) => {
          if (!cancelled && data) apply(data);
        });

      const channel = supabase
        .channel("stage")
        .on(
          "postgres_changes",
          { event: "UPDATE", schema: "public", table: "settings" },
          ({ new: settings }) => apply(settings as StageSettings),
        )
        .subscribe();
      stop = () => supabase.removeChannel(channel);
    });

    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  return { track, showOn };
}

// The show's hours, when the site keeps quiet on every phone by itself.
// Checked again at each end of them and whenever the page comes back into
// view, as a phone's timers sleep with it.
const showHours = [event.startsAt.getTime(), event.endsAt.getTime()];

function duringShow() {
  const now = Date.now();
  return now >= showHours[0] && now < showHours[1];
}

function atShowEdges(changed: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  function schedule() {
    const now = Date.now();
    const next = showHours.find((edge) => edge > now);
    if (next === undefined) return;
    timer = setTimeout(
      () => {
        changed();
        schedule();
      },
      Math.min(next - now + 50, 2 ** 31 - 1),
    );
  }
  schedule();
  document.addEventListener("visibilitychange", changed);
  return () => {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", changed);
  };
}

// Whether the site should be quiet: during the show's hours, or while the
// show switch in /admin is on.
export function useResting(showOn: boolean) {
  return useSyncExternalStore(atShowEdges, duringShow, () => false) || showOn;
}

export async function uploadMusic(
  file: File,
  title: string,
  artist: string,
  replacing: Track | null,
) {
  const supabase = await getSupabase();
  const files = supabase.storage.from(BUCKET);
  const extension = file.name.split(".").pop()?.toLowerCase() || "mp3";
  const path = `${Date.now()}.${extension}`;

  const upload = await files.upload(path, file, {
    contentType: file.type || "audio/mpeg",
    cacheControl: "31536000",
  });
  if (upload.error) throw upload.error;

  const { error } = await supabase
    .from("settings")
    .update({
      music_path: path,
      music_title: title.trim(),
      music_artist: artist.trim(),
    })
    .eq("id", true);
  if (error) {
    await files.remove([path]);
    throw error;
  }
  if (replacing) await files.remove([replacing.path]);
}

export async function removeMusic(track: Track) {
  const supabase = await getSupabase();
  const { error } = await supabase
    .from("settings")
    .update({ music_path: null, music_title: null, music_artist: null })
    .eq("id", true);
  if (error) throw error;
  await supabase.storage.from(BUCKET).remove([track.path]);
}

export async function setShowOn(on: boolean) {
  const supabase = await getSupabase();
  const { error } = await supabase
    .from("settings")
    .update({ show_on: on })
    .eq("id", true);
  if (error) throw error;
}
