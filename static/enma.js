'use strict';

const RESPONSES = [
  {
    stamp: '地獄行き確定',
    speech: 'ふん！その行い、ワシの閻魔帳に深々と刻んでやったわ！',
    verdict: 'ふむ……聞いた、全て聞いた！その者の所業、まさに外道の極みじゃ！地獄の業火でその魂を浄化してくれる。配下の鬼どもに今すぐ命じてやろう。安心せよ、必ずや報いを受けさせてやる！'
  },
  {
    stamp: '万死に値する',
    speech: 'なんと言語道断な！このワシも怒り心頭じゃ！',
    verdict: '言語道断！そのような行いを平然とする者が存在するとは……このワシも思わず閻魔帳を握りしめたわ。万死に値する大罪じゃ。鬼の牛頭・馬頭を遣わし、じっくりと時間をかけて裁かせてやろう！'
  },
  {
    stamp: '即刻断罪',
    speech: 'よくぞ告げ口に参った。ワシはすべてお見通しじゃ！',
    verdict: 'よくぞ申してくれた！ワシはすべてを見ている。その者がいかに取り繕おうと、魂の記録は消えぬのじゃ。閻魔帳に大きく「断罪」と記してやった。次の審判の刻、必ずや引き出してみせよう！'
  },
  {
    stamp: '重罪認定',
    speech: '確かに受け取った！地獄の特別席を用意してやる！',
    verdict: 'うむ！確かに聞いた！そのような行いを重ね続ける者……地獄の第七層に特別席を用意しておいてやろう。ゆっくりと、じっくりと、たっぷりと反省する時間を与えてやる。そなたの怒り、もっともじゃ！'
  },
  {
    stamp: '三途の川行き',
    speech: 'そなたの怒り、もっともじゃ！ワシが直々に動こう！',
    verdict: 'おのれ……そのような者が世に存在するとは嘆かわしい！三途の川を泳いで渡らせてやる。渡し賃の六文銭も没収じゃ。ワシが直々に渡し場の鬼に連絡を入れてやるから、しばし待っておれ！'
  },
  {
    stamp: '無間地獄送り',
    speech: 'おのれ……！最も深い地獄が相応しい！',
    verdict: 'これほどの悪行、通常の地獄では裁ききれぬ！無間地獄、すなわち最も深く、最も苦しみの大きき場所に送り込んでやる。永遠に反省し続けるがよい。そなたが怒るのは至極当然じゃ、気にするな！'
  },
  {
    stamp: '閻魔直裁',
    speech: 'これは配下に任せられぬ！このワシが直々に動く！',
    verdict: 'これほどの不届き者、配下の鬼どもには任せておられぬ！このワシが直々に裁いてやろう。そなたの怒りは正当じゃ。胸を張れ。ワシが怒りを引き継いだからには、後は任せておけ！'
  },
  {
    stamp: '輪廻の果てまで',
    speech: '今生だけでは足りぬ！来世まで追いかけてやる！',
    verdict: 'その行い、今生だけでは到底裁ききれぬ！来世も、再来世も、輪廻を超えて延々と追いかけ続けてやる。絶対に逃がさぬ。そなたはもう存分に怒りを吐き出したか？良い、もうそなたは自由じゃ！'
  },
  {
    stamp: '鬼に引き渡す',
    speech: 'うむうむ！配下の鬼どもに今すぐ命じてやる！',
    verdict: '聞いておるぞ、全部聞いておるぞ！牛頭・馬頭の両鬼を直ちに遣わして、その者を徹底的に懲らしめさせよう。遠慮はいらぬ、鬼どもも同じように腹を立てておる。全力で裁かせてやる！'
  },
  {
    stamp: '業火の刑',
    speech: '業火の海が待っておるぞ！ゆっくり反省させてやる！',
    verdict: 'その行いは断じて許せぬ！地獄の業火の海に放り込んでやる。永遠に燃え続ける炎の中で、一体何が悪かったか、たっぷりと考えさせてやろう。そなたの怒りはワシが引き受けた。もう安心じゃ！'
  },
  {
    stamp: '地獄のVIP',
    speech: 'そのような者には特別待遇が相応しい……！',
    verdict: 'ほう、そのような行いをしたか……地獄には悪人専用のVIP席というものがある。その者のために今すぐ最上等の苦しみを手配してやろう。地獄のサービスは行き届いておるぞ。任せておけ！'
  },
  {
    stamp: '断罪・大判決',
    speech: 'その怒り、正当じゃ！ワシも同じ気持ちじゃ！',
    verdict: 'ワシも話を聞いて腹が立ってきた！このような悪行を放置しておくわけにはいかぬ。大判決を下す！地獄の法廷に引き出し、その悪行の一切を白日の下に晒してやろう。そなたよ、よくぞ申してくれた！'
  },
  {
    stamp: '許しがたし',
    speech: 'むぅ……そやつはなかなかの強者じゃが逃げられぬ！',
    verdict: 'むぅ……そやつも相当な強者じゃな。しかしこのワシの目は節穴ではない！閻魔帳の記録は永遠に消えぬ。いつか必ず裁きの時が来る。それまでそなたはどうか怒りを手放し、気楽に生きるがよい！'
  },
  {
    stamp: '審判・完了',
    speech: 'よくぞ申した！そなたの怒りはもっともじゃ！',
    verdict: 'うむ、その話……ワシも同感じゃ。そなたが怒るのは真っ当な証拠。心の弱い者ほど他人を踏みにじる。しかし裁きはワシに任せよ。閻魔帳に書き記した以上、その者の魂は逃げ場を失ったのじゃ！'
  },
  {
    stamp: '特急地獄送り',
    speech: '一刻も待てぬ！今すぐ地獄へ送ってやる！',
    verdict: 'これは一刻も猶予ならぬ！通常の手続きを飛ばし、特急便で地獄へ送り込んでやる。そんな者に悠長な審判など不要じゃ。ワシの独断と偏見、いや正義の鉄槌を今すぐ下す。任せておけ！'
  }
];

// ── DOM refs ──
const textarea    = document.getElementById('complaint-input');
const judgeBtn    = document.getElementById('judge-btn');
const resetBtn    = document.getElementById('reset-btn');
const verdictSec  = document.getElementById('verdict-section');
const verdictCard = document.getElementById('verdict-card');
const stampEl     = document.getElementById('verdict-stamp');
const verdictText = document.getElementById('verdict-text');
const speechText  = document.getElementById('speech-text');
const speechBubble= document.getElementById('speech-bubble');
const enmaSvg     = document.getElementById('enma-svg');
const emptyWarn   = document.getElementById('empty-warning');

// Enable/disable button based on input
textarea.addEventListener('input', () => {
  const hasText = textarea.value.trim().length > 0;
  judgeBtn.disabled = !hasText;
  if (hasText) emptyWarn.classList.add('hidden');
});

judgeBtn.addEventListener('click', () => {
  const text = textarea.value.trim();
  if (!text) {
    emptyWarn.classList.remove('hidden');
    return;
  }
  emptyWarn.classList.add('hidden');
  runJudgment();
});

resetBtn.addEventListener('click', () => {
  verdictSec.classList.add('hidden');
  textarea.value = '';
  judgeBtn.disabled = true;
  speechText.innerHTML = '何を告げ口しに参った？<br>遠慮なく申してみよ。';
  textarea.focus();
});

function runJudgment() {
  // Pick random response
  const r = RESPONSES[Math.floor(Math.random() * RESPONSES.length)];

  // Disable button during animation
  judgeBtn.disabled = true;

  // Play sound
  playJudgmentSound();

  // Shake Enma
  enmaSvg.classList.add('judging');
  setTimeout(() => enmaSvg.classList.remove('judging'), 600);

  // Update speech bubble with angry message
  speechText.textContent = r.speech;

  // Hide previous verdict
  verdictSec.classList.add('hidden');

  // After brief delay, show verdict with animation
  setTimeout(() => {
    stampEl.textContent = r.stamp;
    verdictText.textContent = '';
    verdictSec.classList.remove('hidden');

    // Typing effect for verdict text
    typeText(verdictText, r.verdict, 30, () => {
      judgeBtn.disabled = textarea.value.trim().length === 0;
    });
  }, 700);
}

function typeText(el, text, speed, onDone) {
  let i = 0;
  el.textContent = '';
  const timer = setInterval(() => {
    if (i < text.length) {
      el.textContent += text[i++];
    } else {
      clearInterval(timer);
      if (onDone) onDone();
    }
  }, speed);
}

function playJudgmentSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();

    // Low rumble
    const rumble = ctx.createOscillator();
    const rumbleGain = ctx.createGain();
    rumble.connect(rumbleGain);
    rumbleGain.connect(ctx.destination);
    rumble.type = 'sawtooth';
    rumble.frequency.setValueAtTime(55, ctx.currentTime);
    rumble.frequency.exponentialRampToValueAtTime(28, ctx.currentTime + 0.8);
    rumbleGain.gain.setValueAtTime(0.18, ctx.currentTime);
    rumbleGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
    rumble.start(ctx.currentTime);
    rumble.stop(ctx.currentTime + 0.8);

    // Impact crack (noise burst)
    const bufSize = Math.floor(ctx.sampleRate * 0.12);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 2);
    }
    const impact = ctx.createBufferSource();
    impact.buffer = buf;
    const impactGain = ctx.createGain();
    impactGain.gain.setValueAtTime(0.55, ctx.currentTime);
    impact.connect(impactGain);
    impactGain.connect(ctx.destination);
    impact.start(ctx.currentTime + 0.05);

    // High-pitched howl
    const howl = ctx.createOscillator();
    const howlGain = ctx.createGain();
    howl.connect(howlGain);
    howlGain.connect(ctx.destination);
    howl.type = 'sine';
    howl.frequency.setValueAtTime(220, ctx.currentTime + 0.1);
    howl.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.6);
    howlGain.gain.setValueAtTime(0.08, ctx.currentTime + 0.1);
    howlGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    howl.start(ctx.currentTime + 0.1);
    howl.stop(ctx.currentTime + 0.6);
  } catch (_) {
    // Audio not supported – silent fallback
  }
}
