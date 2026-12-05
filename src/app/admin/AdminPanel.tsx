"use client";

import Image from "next/image";
import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import type { Session } from "@supabase/supabase-js";
import {
  setMusicTrack,
  setMusicVolume,
  setMusicWanted,
} from "@/components/book/player";
import { buttonClass } from "@/components/ui/Button";
import { event } from "@/content/event";
import { formatTime } from "@/lib/date";
import { photoUrl, removePhoto, uploadPhoto, useGallery } from "@/lib/gallery";
import { removeWish, setGuestbookOpen, useGuestbook } from "@/lib/guestbook";
import {
  removeMusic,
  setShowOn,
  setVolume,
  uploadMusic,
  useResting,
  useStage,
} from "@/lib/music";
import { supabase } from "@/lib/supabase";

const fieldClass =
  "mt-1.5 block w-full rounded-sm border border-gold-500/30 bg-maroon-900/70 px-3 py-2.5 text-base text-ivory focus:border-gold-200 focus:outline-none";
const labelClass =
  "font-display text-[0.65rem] tracking-[0.3em] text-gold-200 uppercase";

// For running the evening from a phone: hold the show on if it runs late,
// open the guestbook, remove a wish, choose the music, add photos to the
// gallery. Only emails in public.admins can change anything.
export function AdminPanel() {
  const [session, setSession] = useState<Session | null | undefined>();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, next) =>
      setSession(next),
    );
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) return;
    supabase.rpc("is_admin").then(({ data }) => setIsAdmin(data === true));
  }, [session]);

  async function signOut() {
    await supabase.auth.signOut();
    setIsAdmin(null);
  }

  return (
    <main className="mx-auto min-h-svh max-w-xl px-5 py-10">
      <header className="text-center">
        <p className={labelClass}>Margam · Sushma Sekaran</p>
        <h1 className="mt-2 text-gilded font-display text-3xl uppercase">
          Admin
        </h1>
      </header>

      {session === undefined || (session && isAdmin === null) ? (
        <p className="mt-10 text-center text-ivory/70 italic">Loading…</p>
      ) : !session ? (
        <SignIn />
      ) : !isAdmin ? (
        <div className="mt-10 text-center">
          <p className="text-ivory/80">
            {session.user.email} isn&apos;t on the admin list.
          </p>
          <SignOut onClick={signOut} />
        </div>
      ) : (
        <>
          <p className="mt-3 text-center text-sm text-ivory/70">
            Signed in as {session.user.email}
          </p>
          <ShowControls />
          <GuestbookControls />
          <MusicControls />
          <GalleryControls />
          <SignOut onClick={signOut} />
        </>
      )}
    </main>
  );
}

function SignIn() {
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    setFailed(Boolean(error));
    setBusy(false);
  }

  return (
    <form onSubmit={signIn} className="mt-10 space-y-4">
      <label className="block">
        <span className={labelClass}>Email</span>
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          className={fieldClass}
        />
      </label>
      <label className="block">
        <span className={labelClass}>Password</span>
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className={fieldClass}
        />
      </label>
      {failed && (
        <p className="text-sm text-gold-200 italic">
          That email and password don&apos;t match.
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className={`w-full ${buttonClass("solid")}`}
      >
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

function GuestbookControls() {
  const { wishes, open } = useGuestbook(true);
  const [saving, setSaving] = useState(false);

  async function toggle() {
    setSaving(true);
    try {
      await setGuestbookOpen(!open);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Panel title="Guestbook">
      <div className="flex items-center justify-between gap-4">
        <p>
          {open ? "Open: guests can write wishes." : "Closed to new wishes."}
        </p>
        <Switch
          on={open}
          label="Guests can write wishes"
          disabled={saving}
          onClick={toggle}
        />
      </div>

      <ul className="mt-5 space-y-2">
        {wishes?.map((wish) => (
          <li
            key={wish.id}
            className="flex items-start gap-3 border border-gold-500/20 bg-maroon-900/60 px-3 py-2.5"
          >
            <div className="min-w-0 flex-1">
              <p className="leading-snug whitespace-pre-line">{wish.message}</p>
              <p className="mt-1 text-sm text-gold-200/85 italic">
                — {wish.name}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (confirm(`Remove the wish from ${wish.name}?`)) {
                  removeWish(wish.id);
                }
              }}
              className="shrink-0 py-1 font-display text-[0.6rem] tracking-[0.2em] text-gold-200 uppercase"
            >
              Remove
            </button>
          </li>
        ))}
        {wishes?.length === 0 && (
          <li className="text-ivory/70 italic">No wishes yet.</li>
        )}
      </ul>
    </Panel>
  );
}

// The bucket refuses anything bigger.
const MAX_SONG_MB = 15;

// The site keeps to the show's hours by itself: every phone goes quiet and
// the cover says she's on stage. The switch is for a show that starts
// early or runs late.
function ShowControls() {
  const { showOn } = useStage();
  const onStage = useResting(showOn);
  const [saving, setSaving] = useState(false);

  async function toggle() {
    setSaving(true);
    try {
      await setShowOn(!showOn);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Panel title="The show">
      <div className="flex items-center justify-between gap-4">
        <p>{onStage ? "On stage now. Phones are quiet." : "Not on stage."}</p>
        <Switch
          on={showOn}
          label="The show is on"
          disabled={saving}
          onClick={toggle}
        />
      </div>
      <p className="mt-2 text-sm text-ivory/70">
        From {formatTime(event.startsAt)} to {formatTime(event.endsAt)} this
        happens by itself: every phone goes quiet and the cover says she is on
        stage. If the show starts early or runs late, turn this on, then off
        when it ends.
      </p>
    </Panel>
  );
}

function MusicControls() {
  const { track, volume } = useStage();
  const [listening, setListening] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  // Played the way guests hear it, through the book's own player.
  useEffect(() => setMusicTrack(track?.url ?? null), [track]);
  useEffect(() => () => setMusicWanted(false), []);

  function listen() {
    setMusicWanted(!listening);
    setListening(!listening);
  }

  async function upload(submitted: FormEvent<HTMLFormElement>) {
    submitted.preventDefault();
    const form = submitted.currentTarget;
    const fields = new FormData(form);
    const file = fields.get("song") as File;
    if (file.size > MAX_SONG_MB * 1024 * 1024) {
      setProblem(
        `That file is over ${MAX_SONG_MB} MB. An mp3 at 128 kbps is about 1 MB a minute.`,
      );
      return;
    }
    setProblem(null);
    setUploading(true);
    try {
      await uploadMusic(
        file,
        String(fields.get("title")),
        String(fields.get("artist")),
        track,
      );
      form.reset();
    } catch {
      setProblem("The song couldn't be uploaded. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <Panel title="Music">
      {track ? (
        <div className="border border-gold-500/20 bg-maroon-900/60 px-3 py-2.5">
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <p className="leading-snug">{track.title}</p>
              <p className="mt-1 text-sm text-gold-200/85 italic">
                {track.artist}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (
                  confirm(`Remove “${track.title}”? The book will be silent.`)
                ) {
                  setMusicWanted(false);
                  setListening(false);
                  removeMusic(track);
                }
              }}
              className="shrink-0 py-1 font-display text-[0.6rem] tracking-[0.2em] text-gold-200 uppercase"
            >
              Remove
            </button>
          </div>
          <button
            type="button"
            aria-pressed={listening}
            onClick={listen}
            className={`mt-3 w-full ${buttonClass()}`}
          >
            {listening ? "Stop" : "Listen"}
          </button>
          <VolumeSlider saved={volume} />
        </div>
      ) : (
        <p className="text-ivory/70 italic">
          No music yet. Guests hear only the lamp being lit.
        </p>
      )}

      <form onSubmit={upload} className="mt-5 space-y-4">
        <p className="text-sm text-ivory/70">
          {track ? "To change it, upload" : "Upload"} an mp3 or m4a, up to{" "}
          {MAX_SONG_MB} MB. It plays softly on a loop once the lamp is lit.
        </p>
        <label className="block">
          <span className={labelClass}>Song</span>
          <input
            name="song"
            type="file"
            required
            accept="audio/mpeg,audio/mp4,audio/aac,audio/x-m4a,.mp3,.m4a,.aac"
            className={`${fieldClass} file:mr-3 file:rounded-sm file:border-0 file:bg-gold-500 file:px-3 file:py-1 file:text-sm file:text-maroon-950`}
          />
        </label>
        <label className="block">
          <span className={labelClass}>Title</span>
          <input name="title" required maxLength={100} className={fieldClass} />
        </label>
        <label className="block">
          <span className={labelClass}>Singer</span>
          <input
            name="artist"
            required
            maxLength={100}
            className={fieldClass}
          />
        </label>
        {problem && <p className="text-sm text-gold-200 italic">{problem}</p>}
        <button
          type="submit"
          disabled={uploading}
          className={`w-full ${buttonClass("solid")}`}
        >
          {uploading ? "Uploading…" : track ? "Replace the song" : "Upload"}
        </button>
      </form>
    </Panel>
  );
}

// Saved when let go, so phones already playing the song only hear where
// it lands. While Listen is on, it changes as it moves.
function VolumeSlider({ saved }: { saved: number }) {
  const [level, setLevel] = useState(saved);
  const [last, setLast] = useState(saved);
  if (saved !== last) {
    setLast(saved);
    setLevel(saved);
  }

  useEffect(() => setMusicVolume(level), [level]);

  async function save() {
    if (level === saved) return;
    try {
      await setVolume(level);
    } catch {
      setLevel(saved);
    }
  }

  return (
    <label className="mt-5 block">
      <span className="flex items-baseline justify-between">
        <span className={labelClass}>Volume</span>
        <span className="text-sm text-ivory/70">
          {Math.round(level * 100)}%
        </span>
      </span>
      <input
        type="range"
        min={0.1}
        max={1}
        step={0.05}
        value={level}
        onChange={(event) => setLevel(Number(event.target.value))}
        onPointerUp={save}
        onKeyUp={save}
        className="mt-2 block w-full accent-gold-500"
      />
      <span className="mt-1 block text-sm text-ivory/70">
        How loud the song is against the lamp&apos;s sounds. Each guest&apos;s
        phone volume still applies.
      </span>
    </label>
  );
}

function GalleryControls() {
  const photos = useGallery(true);
  const [progress, setProgress] = useState<string | null>(null);
  const [failures, setFailures] = useState(0);

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const files = [...(event.target.files ?? [])];
    event.target.value = "";
    setFailures(0);
    for (const [i, file] of files.entries()) {
      setProgress(`Uploading ${i + 1} of ${files.length}…`);
      try {
        await uploadPhoto(file);
      } catch {
        setFailures((count) => count + 1);
      }
    }
    setProgress(null);
  }

  return (
    <Panel title="Gallery">
      <label
        className={`w-full cursor-pointer ${buttonClass("solid")} ${progress ? "pointer-events-none opacity-60" : ""}`}
      >
        {progress ?? "Add photos"}
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={upload}
          className="sr-only"
        />
      </label>
      {failures > 0 && (
        <p className="mt-2 text-sm text-gold-200 italic">
          {failures === 1 ? "One photo" : `${failures} photos`} couldn&apos;t be
          uploaded. Please try again.
        </p>
      )}

      <ul className="mt-5 grid grid-cols-3 gap-2">
        {photos?.map((photo) => (
          <li key={photo.id} className="relative">
            <Image
              src={photoUrl(photo.path)}
              alt=""
              width={photo.width}
              height={photo.height}
              sizes="30vw"
              className="aspect-square w-full object-cover"
            />
            <button
              type="button"
              onClick={() => {
                if (confirm("Remove this photo from the gallery?")) {
                  removePhoto(photo);
                }
              }}
              className="absolute inset-x-0 bottom-0 bg-maroon-950/85 py-1.5 font-display text-[0.55rem] tracking-[0.2em] text-gold-200 uppercase"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      {photos?.length === 0 && (
        <p className="mt-2 text-ivory/70 italic">No photos yet.</p>
      )}
    </Panel>
  );
}

function Switch({
  on,
  label,
  disabled,
  onClick,
}: {
  on: boolean;
  label: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="relative h-8 w-14 shrink-0 rounded-full border border-gold-500/50 transition-colors disabled:opacity-50 aria-checked:bg-gold-500"
    >
      <span
        className={`absolute top-1 left-1 size-5.5 rounded-full transition-transform ${on ? "translate-x-6 bg-maroon-950" : "bg-gold-200"}`}
      />
    </button>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8 border border-gold-500/25 bg-maroon-900/40 p-5">
      <h2 className="mb-4 font-display text-lg tracking-[0.15em] text-gold-200 uppercase">
        {title}
      </h2>
      {children}
    </section>
  );
}

function SignOut({ onClick }: { onClick: () => void }) {
  return (
    <div className="mt-8 text-center">
      <button type="button" onClick={onClick} className={buttonClass()}>
        Sign out
      </button>
    </div>
  );
}
