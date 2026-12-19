'use strict';

// These rules point to language in the supplied passage. They do not verify its claims.
const LinekeeperWriting = (() => {
  const boundary = new Intl.Segmenter('zh', { granularity: 'sentence' });
  const signals = {
    conclusion: /这意味着|由此可见|可以看出|我的判断是|我的结论是|因此|所以|这说明|这证明|\b(therefore|thus|this (?:means|suggests|shows|proves)|in short|my point is)\b/i,
    reasoning: /因为|由于|原因在于|之所以|如果|若是|假如|一旦|\b(because|since|as a result of|if|unless|without)\b/i,
    example: /例如|比如|举个例子|以.+为例|\b(for example|for instance|such as|one example)\b/i,
    turn: /但[是却]?|然而|可后来|反而|没想到|却|\b(but|yet|however|instead|until)\b/i,
    before: /我(?:一直|曾经|原来|以前)?以为|原先|起初|\b(I used to (?:think|believe)|I thought|at first|initially)\b/i,
    definition: /指的是|是指|被称为|称作|\b(is (?:a|an|the term)|means|is called|refers to)\b/i,
    detail: /我(?:看到|看见|听到|发现|记下|问了)|他说|她说|受访者|读者(?:说|问)|\b(I (?:saw|heard|noticed|counted|asked)|a reader (?:said|asked))\b/i,
    metric: /\d(?:[\d.,]*\d)?\s*(?:[%％]|人次|人|次|倍|条|名|位|个|分钟|小时|元|万|亿|名|seconds?\b|hours?\b|minutes?\b|views?\b|people\b|readers?\b|participants?\b|percent\b|fold\b)|[%％]|翻[了]?倍|翻[了]?[两三四]倍|增长|下降|减少|\b(doubled|tripled|percent|rose|fell|increased|decreased)\b/i,
    qualified: /还?不能(?:说明|证明|确定)|未必|尚不|或许|暂时无法|仍需|可能|有待验证|\b(might|could be|may be|cannot (?:tell|prove)|does(?:n.t| not) prove|only suggests)\b/i,
    preference: /偏爱|更喜欢|更爱|更想|更需要|都想|\b(prefer|prefers|love|want)\b/i,
    switch: /还(?:同时)?(?:换|改|调整)|同时(?:更换|调整|改变|修改)|\b(also (?:changed|switched)|at the same time)\b/i,
    scope: /所有人|所有(?:读者|观众|用户|客户)|每个(?:人|读者|观众|用户|客户)|人人|大家都|必然|一定会|\b(everyone|nobody|always|never|all (?:readers|users|customers|viewers))\b/i,
    vague: /很有价值|效果很好|特别好|非常好|很成功|显著提升|更高效|大有帮助|\b(very (?:good|successful|helpful)|highly effective|adds value|great results)\b/i,
    compare: /相比|比(?:上次|之前|原来|过去|同期)|上(?:周|月|期|季)同期|对照组|从.{1,14}(?:涨|增|升|降|变|到)|\b(compared (?:to|with)|from .{1,18} to|control group|last (?:week|month))\b/i,
    question: /[?？][”’"']?$/,
  };

  const patterns = {
    change: { id:'change', label:'从原先的判断写到改变的那一刻', prompts:['我原来怎么想？用一句话把那个判断写清楚。','哪个具体细节让我改了主意？把它写成读者也能看到的一幕。'] },
    mechanism: { id:'mechanism', label:'先写条件，再解释结果', prompts:['在我的选题里，如果拿掉某个条件，事情原本会怎样？','把这个条件放回来，具体哪一步变了？结果又怎样？'] },
    example: { id:'example', label:'给判断配一个读者能看见的例子', prompts:['我希望读者记住哪一个具体判断？','哪一个人、动作或场景能说明它？写出现场的细节。'] },
    observation: { id:'observation', label:'从一次观察写到有限的判断', prompts:['我实际看到了什么？先写事实，保留当时的范围或比较对象。','这件事支持我说到哪一步？写一句证据撑得住的话。'] },
    question: { id:'question', label:'用一个问题带出回答', prompts:['如果我是第一次接触这个题目的读者，最想问什么？','用一句话回答，再补一个能解释这个答案的细节。'] },
  };

  function split(input) {
    const sentences = [];
    for (const para of String(input ?? '').trim().split(/\r?\n/)) {
      let start = 0;
      for (const {segment, index} of boundary.segment(para)) {
        let end = index + segment.length;
        // Keep titles attached to the following name when ICU splits, e.g. "Dr. Lee".
        if (/\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr)\.\s*$/i.test(segment) && end < para.length) continue;
        // ICU may attach an opening quote to the preceding sentence.
        if (end < para.length) end -= segment.match(/[“‘「『]+\s*$/u)?.[0].length || 0;
        const sentence = para.slice(start, end).trim();
        if (/[\p{L}\p{N}]/u.test(sentence)) sentences.push(sentence);
        start = end;
      }
    }
    return sentences;
  }

  function finding(sentences, index, reason) {
    return {quote:sentences[index], index, reason};
  }

  function pickClaim(sentences) {
    if (!sentences.length) return null;
    const lastConclusion = sentences.findLastIndex(s => signals.conclusion.test(s) && !signals.question.test(s));
    if (lastConclusion >= 0) return finding(sentences, lastConclusion, '句中有收束判断的词，可以先核对这里是否是作者想让人记住的意思。');
    const turn = sentences.findLastIndex(s => signals.turn.test(s) && !signals.question.test(s));
    if (turn >= 0 && sentences.some(s => signals.before.test(s))) {
      return finding(sentences, turn, '前面交代了原先的判断，这里出现转折，可以检查判断怎样改变。');
    }
    if (signals.question.test(sentences[0]) && sentences.length > 1) {
      const answer = sentences.findIndex(s => !signals.question.test(s));
      if (answer > 0) return finding(sentences, answer, '这是问题之后的第一句陈述，可以检查它回答了什么。');
    }
    const definition = sentences.findIndex(s => signals.definition.test(s));
    if (definition >= 0) return finding(sentences, definition, '这句给概念起名或作了解释，可以检查后文是否围绕它展开。');
    return finding(sentences, 0, sentences.length === 1 ? '目前只有这一句，先用自己的话概括它。' : '先把首句当作阅读起点，再和结尾对照。');
  }

  const roles = [
    ['例子',signals.example,'这句点出了一个例子。试着说清它具体说明了哪一点。'],
    ['条件或原因',signals.reasoning,'这句带有条件或因果提示，可以核对它与结论的关系。'],
    ['转折',signals.turn,'这句有转折提示，可以对照转折前后的说法。'],
    ['观察细节',signals.detail,'这句写到了某人的观察或原话，可以找出具体发生了什么。'],
    ['数据或变化',signals.metric,'这句提到了数量或变化，可以核对它的对象和范围。'],
    ['解释',signals.definition,'这句给一个概念命名或作了解释。'],
  ];

  function analyze(text) {
    const sentences = split(text);
    const claim = pickClaim(sentences);
    if (!claim) return {sentences, claim:null, support:[], patterns:[], note:'请先放入一小段原文。'};
    const support = [];
    const types = new Set();
    sentences.forEach((s,index) => {
      if (index === claim.index) return;
      const role = roles.find(([,signal]) => signal.test(s));
      if (!role || types.has(role[0]) || support.length === 3) return;
      types.add(role[0]);
      support.push({...finding(sentences,index,role[2]),role:role[0]});
    });
    if (!support.length && sentences.length > 1) {
      const index = claim.index === sentences.length - 1 ? claim.index - 1 : claim.index + 1;
      support.push({...finding(sentences,index,'试着接一句“它和重点的关系是……”'),role:'相邻原句'});
    }
    const passage = sentences.join(' ');
    const suggestions = [];
    if (signals.before.test(passage) || signals.turn.test(passage)) suggestions.push(patterns.change);
    if (signals.reasoning.test(passage)) suggestions.push(patterns.mechanism);
    if (signals.metric.test(passage) || signals.detail.test(passage)) suggestions.push(patterns.observation);
    if (signals.example.test(passage) || signals.definition.test(passage)) suggestions.push(patterns.example);
    if (sentences.some(s => signals.question.test(s))) suggestions.push(patterns.question);
    for (const option of [patterns.example, patterns.question]) {
      if (!suggestions.includes(option)) suggestions.push(option);
    }
    const note = sentences.length === 1 ? '只有一句原文。增加前后两句，会更容易看出它承担的作用。' : '这些是根据措辞标出的阅读线索。请用自己的判断核对原文。';
    return {sentences,claim,support,patterns:suggestions.slice(0,3),note};
  }

  function review(draft) {
    const sentences = split(draft);
    const claim = pickClaim(sentences);
    if (!claim) return {claim:null, question:'先写一句你想让读者记住的话。', focus:'', reason:'', quote:'',summary:''};
    const reading = claim.quote.match(/(?:这(?:意味着|说明|证明)|我的(?:判断|结论)是|由此可见|因此|所以|\bthis (?:means|suggests|shows|proves)(?: that)?\b|\btherefore\b)[，、：,:\s]*(.+)$/i);
    const summary = reading ? reading[1].trim() : claim.quote;
    const result = (focus, index, question, reason) => ({claim, summary, focus, quote:sentences[index], question, reason});
    // Only challenge numerical inference when its proposed conclusion is close to the observation.
    const inference = sentences.findIndex((s,i) =>
      !signals.qualified.test(s) && (signals.conclusion.test(s) || signals.preference.test(s)) &&
      sentences.slice(Math.max(0,i-2), i+1).some(line => signals.metric.test(line)));
    if (inference >= 0) {
      const nearby = sentences.slice(Math.max(0,inference-2), inference+2);
      const concurrent = nearby.find(s => signals.switch.test(s));
      let question = '哪项比较能帮我区分你提出的原因和同一时期的其他变化？';
      if (signals.preference.test(sentences[inference])) question = '除了这个数字，还有哪条反馈能说明他们确实有这种偏好？';
      if (concurrent && /标题|headline|title/i.test(concurrent)) question = '标题也变了。你用什么比较来区分标题和内容各自的影响？';
      return result('从现象到判断', inference, question, '段落把数量变化和一个判断放得很近，读者可能想知道中间依据。');
    }
    const broad = sentences.findIndex(s => signals.scope.test(s) && !signals.qualified.test(s));
    if (broad >= 0) {
      const term = sentences[broad].match(signals.scope)[0];
      return result('判断适用的范围', broad, '你说的“'+term+'”具体包括谁，在哪些情况下成立？', '这里把结论说得很广。读者可能想知道你实际观察了哪些人或场景。');
    }
    const vague = sentences.findIndex(s => signals.vague.test(s));
    if (vague >= 0) {
      const term = sentences[vague].match(signals.vague)[0];
      return result('把评价写具体', vague, '你说“'+term+'”，我能从哪个动作、结果或细节看出来？', '这里用了评价词，可以补一个读者能辨认的变化。');
    }
    const metric = sentences.findIndex(s => signals.metric.test(s));
    if (metric >= 0 && !sentences.some(s => signals.compare.test(s))) {
      return result('数字的参照', metric, '这个数字和什么放在一起看，才足以支持你的判断？', '读者可能需要一个参照，例如前一期、起点或总量。');
    }
    const unclear = sentences.findIndex(s => /^(?:他们|她们|这些人|这个做法|这种情况|这种方法|this (?:method|approach)|they\b|it\b)/i.test(s));
    if (unclear === 0) {
      const term = sentences[0].match(/^(?:他们|她们|这些人|这个做法|这种情况|这种方法|this (?:method|approach)|they\b|it\b)/i)[0];
      return result('开头的指代', 0, '第一次读到这里，我该把“'+term+'”理解成谁或什么？', '选段开头用了一个指代词。独立发布时，可以核对前文是否交代过它。');
    }
    if (signals.before.test(draft) && !signals.turn.test(draft)) {
      return result('判断的转折点', claim.index, '后来发生的哪件事，让这个原先的想法值得写下来？', '段落提到了原先的想法，读者可能想看到接下来的转折。');
    }
    return result('读者带走的意思', claim.index, '如果只能让我记住这句话里的一个细节，你会保留哪个？', '这里先用原句定位重点。可以和你打算传达的意思对照一下。');
  }

  return {split,analyze,review};
})();
if (typeof module !== 'undefined' && module.exports) module.exports = LinekeeperWriting;
