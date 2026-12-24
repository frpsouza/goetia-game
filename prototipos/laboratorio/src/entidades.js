// Inimigos, receptáculos, frascos, itens, válvulas e chefes do Laboratório.
// Comportamentos simples, tirados de docs/levels/laboratorio-alquimico.md e djinns-receptaculos.md.
// Sem DOM. Posição de cada entidade: x = centro, y = base (pés ou fundo do objeto).

import { W, H, superficieSob } from "./planta.js";

const G_OBJ = 900;   // gravidade dos objetos que caem (px/s²)

// ---------- ajudas comuns ----------

export const som = (est, nome) => est.eventos.push({ tipo: "som", nome });
export const texto = (est, chave) => est.eventos.push({ tipo: "texto", chave });

export const retHeroi = h => ({ x: h.x, y: h.y, w: h.w, h: h.h });
export const retEnt = e => ({ x: e.x - e.w / 2, y: e.y - e.h, w: e.w, h: e.h });
export const toca = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const centroHeroi = h => ({ x: h.x + h.w / 2, y: h.y + h.h / 2 });

export function ferir(est, dano, deX) {
  const h = est.heroi;
  if (h.morto || h.inv > 0 || h.lunar > 0 || est.fimDeJogo) return false;
  h.vida = Math.max(0, h.vida - dano);
  h.inv = est.aj.heroi.invencivel_s;
  const lado = deX === undefined ? -h.olhar : Math.sign(h.x + h.w / 2 - deX) || 1;
  h.vx = lado * 200; h.vy = -220; h.chao = false;
  som(est, "dano");
  if (h.vida <= 0) { h.morto = true; h.tMorte = 1.5; som(est, "morte"); texto(est, "morte"); }
  return true;
}

export function envenenar(est) {
  const h = est.heroi;
  if (h.morto || h.lunar > 0) return;
  if (h.envenenado <= 0) { texto(est, "envenenado"); som(est, "veneno"); }
  h.envenenado = est.aj.veneno.envenenado_s;
}

function perigo(est, p) { est.perigos.push({ t: 0, ...p }); }

function tiro(est, p) { est.tiros.push({ t: 0, vida: 4, ...p }); }

// Dano em uma entidade; devolve true se ela aceitou o golpe.
export function atingir(est, e, dano) {
  const c = COMPORTAMENTOS[e.tipo];
  if (!c || !c.atingido) return false;
  return c.atingido(e, est, dano) !== false;
}

function perderVida(est, e, dano) {
  e.vida -= dano; e.piscar = 0.15; som(est, "acerto");
  if (e.vida <= 0) { e.vida = 0; return true; }
  return false;
}

const distX = (est, e) => Math.abs(est.heroi.x + est.heroi.w / 2 - e.x);
const ladoDoHeroi = (est, e) => Math.sign(est.heroi.x + est.heroi.w / 2 - e.x) || 1;

// ---------- criação a partir dos marcadores da planta ----------

const ITENS = {
  "Elixir solar": "elixir-solar", "Mercúrio": "mercurio", "Essência de Marte": "marte", "Essência lunar": "lunar",
  "Essência de Júpiter": "jupiter", "Antídoto": "antidoto", "Anel de prata": "anel", "Pedra filosofal": "pedra",
};

export function criarEntidades(est, salaId) {
  const s = est.planta.salas[salaId], lista = [];
  const px = m => ({ x: m.x / 100 * W, y: m.y / 100 * H });
  for (const m of s.markers) {
    if (est.resolvidos.has(m.id)) continue;
    const p = px(m), base = { id: m.id, nome: m.name, x: p.x, y: p.y, t: 0, piscar: 0 };
    const chefeNaSala = s.markers.some(o => o.kind === "boss");
    switch (m.kind) {
      case "diabo": lista.push({ ...base, tipo: "garrafa", w: 14, h: 26, fase: "parada", porChefe: chefeNaSala,
                                  demonstracao: m.id === "D01" }); break;
      case "fogo": case "vento": case "fumaca":
        lista.push({ ...base, tipo: "djinn", sub: m.kind, w: 18, h: 20, fase: "selado", vida: est.aj["djinn-" + m.kind].vida,
                     casa: { x: p.x, y: p.y } }); break;
      case "tigela": lista.push({ ...base, tipo: "tigela", w: 22, h: 14, fase: "contida", vida: est.aj["espirito-tigela"].vida }); break;
      case "homunculo": lista.push({ ...base, tipo: "homunculo", w: 18, h: 24, fase: "repouso", vida: est.aj.homunculo.vida }); break;
      case "veneno": case "volatil":
        if (m.y >= 88) lista.push({ ...base, tipo: "poca-fixa", w: 60, h: 8 });
        else lista.push({ ...base, tipo: "frasco-veneno", sub: m.kind, w: 12, h: 20, fase: "parado" });
        break;
      case "item": {
        const item = ITENS[m.name] || "elixir-solar";
        lista.push({ ...base, tipo: "item", item, w: 16, h: 18, escondido: item === "anel" || item === "pedra" });
        break;
      }
      case "checkpoint": lista.push({ ...base, tipo: "retorno", w: 32, h: 40 }); break;
      case "maquina": lista.push({ ...base, tipo: "maquina", w: 120, h: 190, fria: m.id === "M0" }); break;
      case "lift":
        if (/v[áa]lvula/i.test(m.name)) lista.push({ ...base, tipo: "valvula", w: 22, h: 22, ligada: false });
        else if (/jato/i.test(m.name)) lista.push({ ...base, tipo: "jato", w: 40, h: 220 });
        else lista.push({ ...base, tipo: "passagem", w: 24, h: 40 });
        break;
      case "boss": {
        const chefe = /sapo/i.test(m.name) ? "sapo" : /bael/i.test(m.name) ? "bael" : "astarot";
        if (!est.flags[chefe]) lista.push(criarChefe(est, chefe, base));
        else if (chefe === "sapo" && !est.flags.materia) lista.push(soltar("materia-negra", base));
        else if (chefe === "bael" && !est.flags.prata) lista.push(soltar("prata", base));
        break;
      }
    }
  }
  return lista;
}

function soltar(item, base) {
  return { id: "solto-" + item, nome: item, tipo: "item", item, x: base.x, y: base.y, w: 16, h: 18, t: 0, piscar: 0, escondido: false };
}

function criarChefe(est, chefe, base) {
  const vida = est.aj[chefe].vida;
  if (chefe === "sapo") return { ...base, tipo: "sapo", chefe, w: 150, h: 120, vida, vidaMax: vida, fase: "repouso", t: 1.5, ciclo: 0, atordoado: 0, olhar: 1 };
  if (chefe === "bael") return { ...base, tipo: "bael", chefe, w: 100, h: 100, vida, vidaMax: vida, fase: "andar", t: 2, ciclo: 0,
                                 olhar: -1, invisivel: 0, atordoado: 0, cabeca: "sapo" };
  return { ...base, tipo: "astarot", chefe, w: 150, h: 140, vida, vidaMax: vida, fase: "andar", t: 2, ciclo: 0, olhar: 1,
           montado: true, atordoado: 0 };
}

// ---------- comportamentos ----------

export const COMPORTAMENTOS = {

  // Diabo na garrafa: parada → aviso (oscila) → cai → quebra no primeiro piso → solta o diabo.
  garrafa: {
    atualizar(e, est, dt) {
      const a = est.aj.garrafa, h = est.heroi;
      if (e.fase === "parada") {
        if (e.porChefe) return;
        const raio = e.demonstracao ? W : a.raio_gatilho;
        if (distX(est, e) < raio && h.y + h.h > e.y - 4) armarGarrafa(est, e);
      } else if (e.fase === "aviso") {
        if ((e.t -= dt) <= 0) cairGarrafa(est, e);
      } else if (e.fase === "caindo") {
        e.vy += G_OBJ * dt; e.y += e.vy * dt;
        if (!e.demonstracao && toca(retEnt(e), retHeroi(h))) { ferir(est, a.dano_contato, e.x); quebrarGarrafa(est, e); return; }
        if (e.alvoY === null && e.y > H + 40) { e.morta = true; return; }
        if (e.alvoY !== null && e.y >= e.alvoY) { e.y = e.alvoY; quebrarGarrafa(est, e); }
      } else if (e.fase === "quebrada") {
        if ((e.t -= dt) <= 0 && !e.soltou) {
          e.soltou = true;
          est.novas.push({ id: e.id + "-diabo", tipo: "diabo", x: e.x, y: e.y - 2, w: 20, h: 22, t: a.pausa_ruptura_s, fase: "surgindo",
                           vida: est.aj.diabo.vida, piscar: 0, fugitivo: e.demonstracao, olhar: -1 });
          som(est, "djinn-surge");
        }
        if (e.soltou && (e.tCaco = (e.tCaco ?? 0.6) - dt) <= 0) {
          if (e.porChefe) { Object.assign(e, { fase: "reposta", t: 5 }); } else e.morta = true;
        }
      } else if (e.fase === "reposta") {
        if ((e.t -= dt) <= 0) Object.assign(e, { fase: "parada", x: e.casa.x, y: e.casa.y, soltou: false, tCaco: undefined });
      }
    },
    atingido(e, est) {
      if (e.fase !== "parada" && e.fase !== "aviso") return false;
      cairGarrafa(est, e); return true;
    },
  },

  // Diabo solto: persegue no ar, avisa e cospe fumaça.
  diabo: {
    atualizar(e, est, dt) {
      const a = est.aj.diabo, h = est.heroi, c = centroHeroi(h);
      e.t -= dt;
      if (e.fase === "surgindo") { if (e.t <= 0) Object.assign(e, { fase: e.fugitivo ? "fugir" : "perseguir", t: 0 }); return; }
      if (e.fase === "fugir") { e.y -= 90 * dt; e.x += 30 * dt; if (e.y < -40) e.morta = true; return; }
      if (e.fase === "perseguir") {
        const alvoY = h.y - 6, dx = c.x - e.x, dy = alvoY - e.y, d = Math.hypot(dx, dy) || 1;
        e.x += dx / d * a.velocidade * dt; e.y += dy / d * a.velocidade * dt * 0.8;
        e.olhar = Math.sign(dx) || e.olhar;
        if (d < 110 && e.t <= 0) Object.assign(e, { fase: "aviso", t: a.aviso_s });
      } else if (e.fase === "aviso") {
        if (e.t <= 0) {
          const dx = c.x - e.x, dy = c.y - (e.y - 10), d = Math.hypot(dx, dy) || 1;
          tiro(est, { tipo: "fumaca", x: e.x, y: e.y - 10, vx: dx / d * 170, vy: dy / d * 170, r: 7, dano: a.dano });
          som(est, "fumaca");
          Object.assign(e, { fase: "perseguir", t: a.recarga_s });
        }
      }
      if (toca(retEnt(e), retHeroi(h))) ferir(est, a.dano, e.x);
    },
    atingido(e, est, dano) { if (perderVida(est, e, dano)) e.morta = true; },
  },

  // Djinns: receptáculo selado → aviso → materialização (sem ataque) → ciclo de ataque → dissipação.
  djinn: {
    atualizar(e, est, dt) {
      const a = est.aj["djinn-" + e.sub], h = est.heroi;
      e.t -= dt;
      if (e.fase === "selado") { if (distX(est, e) < 230 && Math.abs(h.y + h.h - e.casa.y) < 200) despertar(est, e); return; }
      if (e.fase === "aviso-receptaculo") { if (e.t <= 0) { Object.assign(e, { fase: "surgindo", t: 0.6 }); som(est, "djinn-surge"); } return; }
      if (e.fase === "surgindo") { if (e.t <= 0) Object.assign(e, { fase: "repouso", t: 0.8 }); return; }
      if (e.fase === "dissipando") { if (e.t <= 0) { e.morta = true; est.resolvidos.add(e.id); } return; }
      e.olhar = ladoDoHeroi(est, e);
      if (e.sub === "fogo") djinnFogo(e, est, a);
      else if (e.sub === "vento") djinnVento(e, est, a, dt);
      else djinnFumaca(e, est, a);
      if (e.solido !== false && toca(retDjinn(e), retHeroi(h))) ferir(est, 1, e.x);
    },
    atingido(e, est, dano) {
      if (e.fase === "selado") { despertar(est, e); return true; }
      if (["aviso-receptaculo", "surgindo", "dissipando"].includes(e.fase) || e.solido === false) return false;
      if (perderVida(est, e, dano)) { Object.assign(e, { fase: "dissipando", t: 0.6 }); som(est, "chefe-vence"); }
    },
  },

  // Tigela de encantamento: protetora enquanto intacta; perturbada, solta um espírito que emite ondas saltáveis.
  tigela: {
    atualizar(e, est, dt) {
      const a = est.aj["espirito-tigela"], h = est.heroi;
      e.t -= dt;
      if (e.fase === "contida") return;
      if (e.fase === "surgindo") { if (e.t <= 0) Object.assign(e, { fase: "ativo", t: 0.6 }); return; }
      if (e.fase === "dissipando") { if (e.t <= 0) { e.morta = true; est.resolvidos.add(e.id); } return; }
      if (e.t <= 0) {
        e.t = a.intervalo_ondas_s;
        for (const lado of [-1, 1]) perigo(est, { tipo: "onda", x: e.x, y: e.y, vx: lado * 150, w: 14, h: 18, dur: 2.2, dano: a.dano });
        som(est, "onda");
      }
      if (toca(retEspirito(e), retHeroi(h))) ferir(est, a.dano, e.x);
    },
    atingido(e, est, dano) {
      if (e.fase === "contida") { Object.assign(e, { fase: "surgindo", t: 0.8 }); som(est, "garrafa-quebra"); return true; }
      if (e.fase !== "ativo") return false;
      if (perderVida(est, e, dano)) Object.assign(e, { fase: "dissipando", t: 0.6 });
    },
  },

  // Homúnculo: bate no vidro (aviso) e lança um pulso lento que encolhe o herói.
  homunculo: {
    atualizar(e, est, dt) {
      const a = est.aj.homunculo, c = centroHeroi(est.heroi);
      e.t -= dt;
      if (e.fase === "repouso") { if (e.t <= 0 && Math.hypot(c.x - e.x, c.y - e.y) < 300) Object.assign(e, { fase: "aviso", t: a.aviso_s }); }
      else if (e.fase === "aviso" && e.t <= 0) {
        const dx = c.x - e.x, dy = c.y - (e.y - 12), d = Math.hypot(dx, dy) || 1;
        tiro(est, { tipo: "pulso", x: e.x, y: e.y - 12, vx: dx / d * 130, vy: dy / d * 130, r: 9, encolhe: true });
        som(est, "onda");
        Object.assign(e, { fase: "repouso", t: a.recarga_s });
      }
    },
    atingido(e, est, dano) { if (perderVida(est, e, dano)) { e.morta = true; est.resolvidos.add(e.id); som(est, "garrafa-quebra"); } },
  },

  // Frascos de veneno: o verde cai e forma poça; o volátil quebra no lugar e solta nuvem.
  "frasco-veneno": {
    atualizar(e, est, dt) {
      const a = est.aj.veneno, h = est.heroi;
      if (e.fase === "parado") {
        const perto = e.sub === "volatil" ? distX(est, e) < 60 && Math.abs(h.y + h.h - e.y) < 70 : distX(est, e) < 70 && h.y > e.y - 4;
        if (perto) { Object.assign(e, { fase: "aviso", t: 0.6 }); som(est, "garrafa-aviso"); }
      } else if (e.fase === "aviso") {
        if ((e.t -= dt) <= 0) quebrarVeneno(est, e);
      } else if (e.fase === "caindo") {
        e.vy += G_OBJ * dt; e.y += e.vy * dt;
        if (e.alvoY === null && e.y > H + 40) { e.morta = true; return; }
        if (e.alvoY !== null && e.y >= e.alvoY) {
          e.y = e.alvoY; e.morta = true; som(est, "garrafa-quebra");
          perigo(est, { tipo: "poca", x: e.x, y: e.y, w: 56, h: 8, dur: a.poca_s });
        }
      }
    },
    atingido(e, est) { if (e.fase === "parado" || e.fase === "aviso") { quebrarVeneno(est, e); return true; } return false; },
  },

  // Poça permanente no caminho baixo: pulsa, ativa e seca.
  "poca-fixa": {
    atualizar(e, est, dt) {
      e.t += dt;
      e.ativa = (e.t % 5) < 3;
      if (e.ativa && toca(retEnt(e), retHeroi(est.heroi))) envenenar(est);
    },
  },

  item: {
    atualizar(e, est) {
      if (e.escondido) {
        if (e.item === "anel" && est.flags.rubedo) e.escondido = false;
        if (e.item === "pedra" && est.flags.astarot) e.escondido = false;
        return;
      }
      if (!est.heroi.morto && toca(retEnt(e), retHeroi(est.heroi))) recolher(est, e);
    },
  },

  retorno: {
    atualizar(e, est) {
      const r = est.retorno;
      if (toca(retEnt(e), retHeroi(est.heroi)) && (r.sala !== est.sala || r.id !== e.id)) {
        est.retorno = { sala: est.sala, x: e.x - 12, y: e.y, id: e.id };
        est.heroi.vida = Math.max(est.heroi.vida, est.aj.heroi.vida);
        som(est, "retorno"); texto(est, "retorno");
      }
    },
  },

  maquina: {
    atualizar() {},
    atingido(e, est) {
      if (e.fria) return false;
      if (e.id === "M2") {
        if (est.flags.rubedo) return true;
        if (est.flags.prata && est.flags.materia) {
          est.flags.rubedo = true; som(est, "maquina-estagio"); texto(est, "maquina.rubedo");
        } else texto(est, "maquina.falta");
        return true;
      }
      return false;
    },
  },

  // Válvulas: ligam a máquina (TV1), revelam Bael (TV3, TV4) ou dissipam o hálito de Astarot (TV6, TV7).
  valvula: {
    atualizar(e, est, dt) { if (e.ligada && (e.t -= dt) <= 0) e.ligada = false; },
    atingido(e, est) {
      e.ligada = true; e.t = 1.2; som(est, "valvula");
      if (e.id === "TV1") {
        if (est.flags.albedo) return true;
        if (est.flags.materia) { est.flags.albedo = true; est.geoSuja = true; som(est, "maquina-estagio"); texto(est, "maquina.albedo"); }
        else texto(est, "maquina.falta");
        return true;
      }
      som(est, "vapor");
      perigo(est, { tipo: "vapor", x: e.x, y: e.y, w: 40, h: 120, dur: 1.0, inofensivo: true });
      for (const c of est.entidades) {
        if (c.tipo === "bael" && c.invisivel > 0) { c.invisivel = 0; c.atordoado = 2; c.fase = "andar"; c.t = 2; }
        if (c.tipo === "astarot") {
          const tinha = est.perigos.some(p => p.tipo === "halito");
          est.perigos = est.perigos.filter(p => p.tipo !== "halito");
          if (tinha) { c.atordoado = 2; c.fase = "andar"; c.t = 2.5; }
        }
      }
      return true;
    },
  },

  // Jato de vapor: borbulha (aviso), sopra para cima, descansa. Ativo a partir do albedo.
  jato: {
    atualizar(e, est, dt) {
      if (!est.flags.albedo) { e.fase = "frio"; return; }
      e.t = (e.t + dt) % 3;
      e.fase = e.t < 0.7 ? "aviso" : e.t < 1.7 ? "sopro" : "pausa";
      if (e.fase === "aviso" && e.t - dt < 0) som(est, "vapor");
      if (e.fase !== "sopro") return;
      const h = est.heroi, col = { x: e.x - e.w / 2, y: H - e.h, w: e.w, h: e.h + 40 };
      if (toca(col, retHeroi(h)) && h.vy > -est.v0 * 1.05) { h.vy = -est.v0 * 1.15; h.chao = false; }
    },
  },

  passagem: { atualizar() {} },

  // ---------- chefes (alvos simples) ----------

  // Sapo do nigredo: imóvel; incha e varre o piso com a língua; às vezes cobre o piso de vapores.
  // A língua sacode a prateleira e derruba a garrafa; garrafa que cai sobre ele o atordoa (golpes valem o triplo).
  sapo: {
    atualizar(e, est, dt) {
      const h = est.heroi;
      e.t -= dt; e.atordoado = Math.max(0, e.atordoado - dt);
      if (e.atordoado > 0) return;
      e.olhar = ladoDoHeroi(est, e);
      if (e.fase === "repouso" && e.t <= 0) {
        e.ciclo++;
        if (e.ciclo % 3 === 0) { Object.assign(e, { fase: "vapores", t: 1.0 }); som(est, "chefe-aviso"); }
        else { Object.assign(e, { fase: "aviso", t: 0.9 }); som(est, "chefe-aviso"); }
      } else if (e.fase === "aviso" && e.t <= 0) {
        const x0 = e.olhar < 0 ? 0 : e.x, x1 = e.olhar < 0 ? e.x : W;
        perigo(est, { tipo: "lingua", x: (x0 + x1) / 2, y: e.y, w: x1 - x0, h: 22, dur: 0.45, dano: est.aj.sapo.dano });
        som(est, "ataque");
        const g = est.entidades.find(o => o.tipo === "garrafa" && o.porChefe && o.fase === "parada");
        if (g && !est.entidades.some(o => o.tipo === "garrafa" && o.fase === "aviso")) armarGarrafa(est, g);
        Object.assign(e, { fase: "repouso", t: 2.2 });
      } else if (e.fase === "vapores" && e.t <= 0) {
        perigo(est, { tipo: "vapores", x: W / 2, y: e.y, w: W, h: 34, dur: 3, envenena: true });
        Object.assign(e, { fase: "repouso", t: 3.5 });
      }
      if (toca(retEnt(e), retHeroi(h))) ferir(est, est.aj.sapo.dano, e.x);
    },
    atingido(e, est, dano) {
      const mult = e.atordoado > 0 ? 3 : 1;
      if (perderVida(est, e, dano * mult)) vencerChefe(est, e, "materia-negra");
    },
  },

  // Bael: anda; a cabeça que vai agir se acende. Sapo cospe veneno em arco; homem solta onda e some;
  // gato dá o bote. Invisível, só a válvula o revela (e o derruba).
  bael: {
    atualizar(e, est, dt) {
      const h = est.heroi, c = centroHeroi(h);
      e.t -= dt; e.atordoado = Math.max(0, e.atordoado - dt);
      if (e.invisivel > 0) e.invisivel = Math.max(0, e.invisivel - dt);
      if (e.atordoado > 0) return;
      const ordem = ["sapo", "homem", "gato"];
      if (e.fase === "andar") {
        e.olhar = ladoDoHeroi(est, e);
        if (Math.abs(c.x - e.x) > 90) e.x += e.olhar * 60 * dt;
        e.x = Math.max(70, Math.min(W - 70, e.x));
        if (e.t <= 0) { e.cabeca = ordem[e.ciclo++ % 3]; Object.assign(e, { fase: "aviso", t: e.cabeca === "gato" ? 0.6 : 0.8 }); som(est, "chefe-aviso"); }
      } else if (e.fase === "aviso" && e.t <= 0) {
        if (e.cabeca === "sapo") {
          const tempo = 0.9, dx = c.x - e.x;
          tiro(est, { tipo: "cuspe", x: e.x + e.olhar * 30, y: e.y - 70, vx: dx / tempo, vy: -G_OBJ * tempo / 2, gravidade: G_OBJ, r: 7,
                      dano: est.aj.bael.dano, poca: true });
          som(est, "veneno");
          Object.assign(e, { fase: "andar", t: 2.0 });
        } else if (e.cabeca === "homem") {
          perigo(est, { tipo: "onda", x: e.x, y: e.y, vx: e.olhar * 240, w: 16, h: 24, dur: 2.6, dano: est.aj.bael.dano });
          som(est, "onda");
          Object.assign(e, { fase: "andar", t: 3.2 }); e.invisivel = 3;
        } else {
          Object.assign(e, { fase: "bote", t: 0.5 }); som(est, "ataque");
        }
      } else if (e.fase === "bote") {
        e.x += e.olhar * 420 * dt; e.x = Math.max(60, Math.min(W - 60, e.x));
        if (e.t <= 0) Object.assign(e, { fase: "andar", t: 2.0 });
      }
      if (e.invisivel <= 0 && toca(retEnt(e), retHeroi(h))) ferir(est, est.aj.bael.dano, e.x);
      else if (e.invisivel > 0 && e.fase === "bote" && toca(retEnt(e), retHeroi(h))) ferir(est, est.aj.bael.dano, e.x);
    },
    atingido(e, est, dano) {
      if (e.invisivel > 0) return false;
      const mult = e.atordoado > 0 ? 2 : 1;
      if (perderVida(est, e, dano * mult)) vencerChefe(est, e, "prata");
    },
  },

  // Astarot: montado, cruza a câmara; inspira e solta o hálito (nuvem baixa; o ponto alto fica livre;
  // o anel e a Essência lunar protegem; as válvulas dissipam). Com metade da vida, luta a pé com a víbora.
  astarot: {
    atualizar(e, est, dt) {
      const h = est.heroi, c = centroHeroi(h);
      e.t -= dt; e.atordoado = Math.max(0, e.atordoado - dt);
      if (e.montado && e.vida <= e.vidaMax / 2) {
        e.montado = false; e.w = 50; e.h = 96; e.fase = "andar"; e.t = 1.5;
        est.perigos = est.perigos.filter(p => p.tipo !== "halito");
        som(est, "chefe-aviso");
      }
      if (e.atordoado > 0) return;
      if (e.fase === "andar") {
        e.olhar = e.montado ? (e.olhar || 1) : ladoDoHeroi(est, e);
        const vel = e.montado ? 55 : 80;
        e.x += e.olhar * vel * dt;
        if (e.montado && (e.x < 110 || e.x > W - 110)) { e.x = Math.max(110, Math.min(W - 110, e.x)); e.olhar *= -1; }
        if (!e.montado) e.x = Math.max(40, Math.min(W - 40, e.x));
        if (!e.montado && Math.abs(c.x - e.x) < 80 && e.t <= 0.8) { Object.assign(e, { fase: "aviso-bote", t: 0.5 }); som(est, "chefe-aviso"); }
        else if (e.t <= 0) {
          e.ciclo++;
          if (e.montado || e.ciclo % 2 === 0) { Object.assign(e, { fase: "inspira", t: 1.0 }); som(est, "chefe-aviso"); }
          else e.t = 1.5;
        }
      } else if (e.fase === "inspira" && e.t <= 0) {
        perigo(est, { tipo: "halito", x: W / 2, y: H, w: W, h: H - 0.40 * H, dur: 3.5, dano: est.aj.astarot.dano });
        som(est, "fumaca");
        Object.assign(e, { fase: "andar", t: 5.5 });
      } else if (e.fase === "aviso-bote" && e.t <= 0) {
        perigo(est, { tipo: "vibora", x: e.x + e.olhar * 55, y: e.y - 40, w: 70, h: 20, dur: 0.3, dano: est.aj.astarot.dano });
        som(est, "ataque");
        Object.assign(e, { fase: "andar", t: 1.6, vulneravel: 1.0 });
      }
      if (e.vulneravel) e.vulneravel = Math.max(0, e.vulneravel - dt);
      if (toca(retEnt(e), retHeroi(h))) ferir(est, 1, e.x);
    },
    atingido(e, est, dano) {
      const mult = e.atordoado > 0 || e.vulneravel > 0 ? 2 : 1;
      if (perderVida(est, e, dano * mult)) {
        est.perigos = est.perigos.filter(p => p.tipo !== "halito");
        vencerChefe(est, e, null);
        texto(est, "maquina.final");
      }
    },
  },
};

// Corpo do djinn (sobre o receptáculo) e do espírito da tigela, para colisão.
export const retDjinn = e => {
  const alt = { fogo: 54, vento: 64, fumaca: 48 }[e.sub];
  return { x: e.x - 14, y: e.y - 16 - alt, w: 28, h: alt };
};
export const retEspirito = e => ({ x: e.x - 12, y: e.y - 48, w: 24, h: 42 });

function armarGarrafa(est, e) {
  if (!e.casa) e.casa = { x: e.x, y: e.y };
  Object.assign(e, { fase: "aviso", t: est.aj.garrafa.aviso_s });
  som(est, "garrafa-aviso");
}

function cairGarrafa(est, e) {
  if (!e.casa) e.casa = { x: e.x, y: e.y };
  e.fase = "caindo"; e.vy = 0;
  e.alvoY = superficieSob(est.geo, e.x, e.y + 2);
}

function quebrarGarrafa(est, e) {
  Object.assign(e, { fase: "quebrada", t: est.aj.garrafa.pausa_ruptura_s });
  som(est, "garrafa-quebra");
  if (!e.porChefe) est.resolvidos.add(e.id);
  for (const c of est.entidades)
    if (c.tipo === "sapo" && Math.abs(c.x - e.x) < c.w / 2 + 10 && c.atordoado <= 0) { c.atordoado = 3.5; c.fase = "repouso"; c.t = 1; som(est, "acerto"); }
}

function quebrarVeneno(est, e) {
  const a = est.aj.veneno;
  est.resolvidos.add(e.id);
  if (e.sub === "volatil") {
    e.morta = true; som(est, "garrafa-quebra");
    perigo(est, { tipo: "nuvem", x: e.x, y: e.y + 10, w: 110, h: 70, dur: a.nuvem_s, envenena: true });
  } else { e.fase = "caindo"; e.vy = 0; e.alvoY = superficieSob(est.geo, e.x, e.y + 2); som(est, "garrafa-aviso"); }
}

function despertar(est, e) {
  Object.assign(e, { fase: "aviso-receptaculo", t: 0.6 });
  som(est, e.sub === "fogo" ? "fogo" : e.sub === "vento" ? "vento" : "fumaca");
}

function djinnFogo(e, est, a) {
  if (e.fase === "repouso" && e.t <= 0) Object.assign(e, { fase: "mira", t: a.aviso_s });
  else if (e.fase === "mira" && e.t <= 0) {
    const c = centroHeroi(est.heroi), ox = e.x, oy = e.y - 50;
    for (const [i, tempo] of [[0, 0.8], [1, 1.15]].map(([i, t]) => [i, t])) {
      const dx = c.x - ox + (i ? 40 * Math.sign(c.x - ox) : 0);
      tiro(est, { tipo: "brasa", x: ox, y: oy, vx: dx / tempo, vy: (c.y - oy) / tempo - G_OBJ * tempo / 2, gravidade: G_OBJ, r: 5, dano: a.dano });
    }
    som(est, "fogo");
    Object.assign(e, { fase: "repouso", t: a.recarga_s });
  }
}

function djinnVento(e, est, a, dt) {
  if (e.fase === "repouso" && e.t <= 0) { Object.assign(e, { fase: "mira", t: a.aviso_s, sentido: ladoDoHeroi(est, e) }); som(est, "vento"); }
  else if (e.fase === "mira" && e.t <= 0) Object.assign(e, { fase: "sopro", t: a.duracao_s });
  else if (e.fase === "sopro") {
    const zona = { x: e.sentido > 0 ? e.x : e.x - 280, y: e.y - 120, w: 280, h: 130 };
    if (toca(zona, retHeroi(est.heroi))) est.heroi.empurrao = e.sentido * a.empurrao;
    if (e.t <= 0) Object.assign(e, { fase: "repouso", t: a.recarga_s });
  }
}

function djinnFumaca(e, est, a) {
  if (!e.pontos) {
    const outro = e.casa.x - 190 > 30 ? e.casa.x - 190 : e.casa.x + 190;
    const y2 = superficieSob(est.geo, outro, -Infinity) ?? e.casa.y;
    e.pontos = [{ x: e.casa.x, y: e.casa.y }, { x: outro, y: y2 }]; e.ponto = 0;
  }
  if (e.fase === "repouso") {
    e.solido = true;
    e.recargaGarra = Math.max(0, (e.recargaGarra || 0) - 1 / 120);   // uma garrada a cada 1,2 s, no máximo
    if (distX(est, e) < 60 && e.t > 0.4 && !e.garra && e.recargaGarra <= 0) { e.garra = 0.4; }
    if (e.garra !== undefined && e.garra !== false) {
      e.garra -= 1 / 120;
      if (e.garra <= 0) {
        perigo(est, { tipo: "garra", x: e.x + e.olhar * 26, y: e.y - 20, w: 40, h: 36, dur: 0.2, dano: a.dano });
        som(est, "ataque"); e.garra = false; e.recargaGarra = 1.2;
      }
    }
    if (e.t <= 0) { Object.assign(e, { fase: "some", t: a.invisivel_s, solido: false, garra: undefined }); e.ponto = 1 - e.ponto; som(est, "fumaca"); }
  } else if (e.fase === "some") {
    e.proximo = e.pontos[e.ponto];
    if (e.t <= 0) Object.assign(e, { fase: "repouso", t: 2.2, solido: true, x: e.proximo.x, y: e.proximo.y });
  } else if (e.fase === "mira") e.fase = "repouso";
}

function recolher(est, e) {
  const h = est.heroi, aj = est.aj.heroi;
  e.morta = true;
  if (!e.id.startsWith("solto-")) est.resolvidos.add(e.id);
  som(est, "item");
  switch (e.item) {
    case "elixir-solar": h.vida = Math.min(aj.vida, h.vida + 2); som(est, "cura"); break;
    case "jupiter": h.vida = Math.min(aj.vida, h.vida + 1); break;
    case "mercurio": h.mercurio = 8; break;
    case "marte": h.marte = 8; break;
    case "lunar": h.lunar = 6; break;
    case "antidoto": h.envenenado = 0; break;
    case "materia-negra": est.flags.materia = true; break;
    case "prata": est.flags.prata = true; break;
    case "anel": est.flags.anel = true; h.anelCarga = 3; est.geoSuja = true; break;
    case "pedra": est.flags.pedra = true; break;
  }
  texto(est, "item." + e.item);
}

function vencerChefe(est, e, item) {
  e.morta = true;
  est.flags[e.chefe] = true;
  est.geoSuja = true;
  som(est, "chefe-vence"); texto(est, "vence." + e.chefe);
  if (item) est.novas.push(soltar(item, { x: e.x, y: e.y }));
  for (const o of est.entidades) if (o.tipo === "garrafa" && o.porChefe) o.morta = true;
  est.perigos = [];
}
