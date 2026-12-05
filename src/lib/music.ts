import {
  createContext,
  useEffect,
  useId,
  useState,
  useSyncExternalStore,
} from "react";
import { event } from "@/content/event";
import { getSupabase } from "./client";

export type Track = {
  path: string;
  url: string;
  title: string;
  artist: string;
};

const BUCKET = "music";

// How loud the music plays, from 0 to 1, until /admin says otherwise.
export const DEFAULT_VOLUME = 0.7;

type StageSettings = {
  music_path: string | null;
  music_title: string | null;
  music_artist: string | null;
  // Missing until the schema with it has been run.
  music_volume?: number;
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

// The music chosen in /admin, if any, its volume, and whether the show
// switch is on, kept live. The track is null until it loads, and if there
// is none.
export function useStage() {
  // Each caller listens on its own channel; two can't share one name.
  const id = useId();
  const [track, setTrack] = useState<Track | null>(null);
  const [volume, setVolume] = useState(DEFAULT_VOLUME);
  const [showOn, setShowOn] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let stop: (() => void) | undefined;

    function apply(settings: StageSettings) {
      setTrack(trackFrom(settings));
      setVolume(settings.music_volume ?? DEFAULT_VOLUME);
      setShowOn(settings.show_on);
    }

    getSupabase().then((supabase) => {
      if (cancelled) return;
      supabase
        .from("settings")
        .select("*")
        .single<StageSettings>()
        .then(({ data }) => {
          if (!cancelled && data) apply(data);
        });

      const channel = supabase
        .channel(`stage${id}`)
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
  }, [id]);

  return { track, volume, showOn };
}

// The show switch, handed down the book so the cover can say she's on
// stage for as long as it's on.
export const ShowSwitch = createContext(false);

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

// Whether the show is on, and so the site quiet: during the show's hours,
// or while the show switch in /admin is on.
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

export async function setVolume(volume: number) {
  const supabase = await getSupabase();
  const { error } = await supabase
    .from("settings")
    .update({ music_volume: volume })
    .eq("id", true);
  if (error) throw error;
}

export async function setShowOn(on: boolean) {
  const supabase = await getSupabase();
  const { error } = await supabase
    .from("settings")
    .update({ show_on: on })
    .eq("id", true);
  if (error) throw error;
}
