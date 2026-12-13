export type Packet = {
  kind: string;
  key?: string;
  id?: number;
  x?: number;
  y?: number;
  lot?: number;
  score?: number;
};
type Signal = {
  session: string;
  reply: string;
  sdp?: RTCSessionDescriptionInit;
  events: { seq: number; data: Packet }[];
  pos?: Packet;
};
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
// Use a separate ephemeral mailbox per peer. Only changed positions, events and
// occasional heartbeats need writes. A direct channel takes over when possible.
export class Link {
  peer?: RTCPeerConnection;
  channel?: RTCDataChannel;
  phase = "Offline";
  private generation = 0;
  private seq = 0;
  private local?: Signal;
  constructor(
    private room: string,
    private change: () => void,
    private receive: (data: Packet) => void,
  ) {}
  get active() {
    return this.phase === "Live" || this.phase === "Relay";
  }
  send(data: Packet) {
    if (!this.active || !this.local) return;
    if (this.channel?.readyState === "open") {
      this.channel.send(JSON.stringify(data));
      return;
    }
    if (data.kind === "pos") this.local.pos = data;
    else {
      this.local.events.push({ seq: ++this.seq, data });
      this.local.events = this.local.events.slice(-18);
    }
  }
  stop() {
    this.generation++;
    const old = this.peer;
    this.peer = undefined;
    this.channel = undefined;
    this.local = undefined;
    old?.close();
    this.phase = "Offline";
    this.change();
  }
  private async directPair(p: number, local: Signal, generation: number) {
    const peer = (this.peer = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    }));
    const attach = (channel: RTCDataChannel) => {
      if (generation !== this.generation) return;
      this.channel = channel;
      channel.onopen = () => {
        if (this.peer === peer) {
          this.phase = "Live";
          this.change();
        }
      };
      channel.onclose = () => {
        if (this.peer === peer && this.phase === "Live") this.stop();
      };
      channel.onmessage = (e) => {
        if (
          this.peer !== peer ||
          typeof e.data !== "string" ||
          e.data.length > 256
        )
          return;
        try {
          const data = JSON.parse(e.data);
          if (data && typeof data.kind === "string") this.receive(data);
        } catch {}
      };
    };
    const publish = async (desc: RTCSessionDescriptionInit) => {
      await peer.setLocalDescription(desc);
      for (let i = 0; i < 30 && peer.iceGatheringState !== "complete"; i++)
        await sleep(100);
      if (peer.localDescription) local.sdp = peer.localDescription.toJSON();
    };
    if (p) peer.ondatachannel = (e) => attach(e.channel);
    else {
      attach(peer.createDataChannel("yard"));
      await publish(await peer.createOffer());
    }
    return async (sdp: RTCSessionDescriptionInit) => {
      if (peer.remoteDescription) return;
      await peer.setRemoteDescription(sdp);
      if (p) await publish(await peer.createAnswer());
    };
  }
  async connect(p: number) {
    this.stop();
    const generation = this.generation;
    const local: Signal = (this.local = {
      session: crypto.randomUUID(),
      reply: "",
      events: [],
    });
    this.phase = "Pairing";
    this.change();
    const pair = this.directPair(p, local, generation).catch(() => null);
    let last = "",
      written = 0,
      seen = 0,
      seenAt = Date.now(),
      established = false;
    while (
      generation === this.generation &&
      this.channel?.readyState !== "open"
    ) {
      if (document.hidden) {
        await sleep(1000);
        continue;
      }
      const json = JSON.stringify(local),
        write = json !== last || Date.now() - written > 10000;
      const ctl = new AbortController(),
        timeout = setTimeout(() => ctl.abort(), 7500);
      try {
        const res = await fetch("/api/link", {
          method: "POST",
          signal: ctl.signal,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            room: this.room,
            p,
            description: write ? json : undefined,
          }),
        });
        if (!res.ok) throw Error();
        const remote = (await res.json()).description;
        if (
          generation !== this.generation ||
          (this.active && this.phase === "Live")
        )
          return;
        if (write) {
          last = json;
          written = Date.now();
        }
        if (remote) {
          const other: Signal = JSON.parse(remote);
          if (local.reply !== other.session) {
            local.reply = other.session;
            seen = 0;
          }
          if (other.reply === local.session) {
            seenAt = Date.now();
            if (!established) {
              this.phase = "Relay";
              this.change();
              established = true;
            }
            if (other.sdp && !this.peer?.remoteDescription)
              void pair.then((fn) => fn?.(other.sdp!)).catch(() => {});
            if (other.pos?.kind === "pos") this.receive(other.pos);
            for (const event of other.events)
              if (event.seq > seen) {
                seen = event.seq;
                this.receive(event.data);
              }
          }
        }
      } catch {
      } finally {
        clearTimeout(timeout);
      }
      if (Date.now() - seenAt > (established ? 25000 : 90000)) {
        this.stop();
        return;
      }
      await sleep(established ? 700 : 1300);
    }
  }
}
