/* =====================================================================
 * 天赋挖掘机 · 问卷数据
 * 数据来源：《16种天赋人格类型·测评问卷.md》(2026-09 新流程版)
 * 结构：QUIZ_DATA.questions 题目哈希表 / TIEBREAKERS 决胜题 / DIM_DEFS 维度 / START_COPY 启动页文案
 * 得分键：FL FR SL SR EL ER UL UR（心流/阴影/能量/无意识 的 L/R）
 * 跳转：next === 'END' 表示主线终点（D5）
 * ===================================================================== */

/* 维度定义（顺序即决胜题固定顺序 F→S→E→U） */
var DIM_DEFS = [
  { code: 'F', label: '心流引擎', L: 'FL', LName: '探索者', R: 'FR', RName: '创造者' },
  { code: 'S', label: '阴影宝藏', L: 'SL', LName: '洞察者', R: 'SR', RName: '连接者' },
  { code: 'E', label: '能量审计', L: 'EL', LName: '独行侠', R: 'ER', RName: '共舞者' },
  { code: 'U', label: '无意识胜任', L: 'UL', LName: '分析师', R: 'UR', RName: '影响师' }
];

var QUIZ_DATA = {
  questions: {
    A1: { id: 'A1', dim: 'F', prompt: '回忆16岁以前，你最容易“忘记时间”去做的事情更像哪种？',
      options: [
        { key: 'A', text: '拆东西、组装东西、捣鼓机械/电子/手工，把家里能拆的都拆了一遍', next: 'A2', score: {} },
        { key: 'B', text: '看书、编故事、写日记、脑补各种剧情，脑子里有个小剧场', next: 'A3', score: {} },
        { key: 'C', text: '画画、音乐、跳舞、做手工创作，搞一些“没用但好看”的东西', next: 'A4', score: {} },
        { key: 'D', text: '跟人辩论、说服别人、给同学“上课”，享受舌战群儒的快感', next: 'A4', score: {} },
        { key: 'E', text: '好像没有特别沉迷的，东搞搞西搞搞，主打一个雨露均沾', next: 'B1', score: {} },
        { key: 'F', text: '发呆。是的，我就是单纯发呆，但发呆的时候脑子里可忙了', next: 'A3', score: {} }
      ] },
    A2: { id: 'A2', dim: 'F', prompt: '（追问动手派）你拆东西的时候，最爽的是哪个环节？',
      options: [
        { key: 'A', text: '“哈！原来是这么回事！”——搞清楚原理的那一刻', next: 'A5', score: { FL: 3 } },
        { key: 'B', text: '“搞定！”——修好/改造成功，看到成果的瞬间', next: 'A5', score: { FR: 2 } },
        { key: 'C', text: '拆的过程本身就是享受，像解谜一样，每颗螺丝都是线索', next: 'A5', score: { FL: 3 } },
        { key: 'D', text: '其实我不拆，我喜欢严格按照说明书拼装，享受秩序感', next: 'A5', score: { FL: 1 } },
        { key: 'E', text: '拆了之后装不回去，但我不在乎，过程比结果重要', next: 'A5', score: { FR: 2 } }
      ] },
    A3: { id: 'A3', dim: 'F', prompt: '（追问文字/发呆派）你脑内小剧场最常上演什么？',
      options: [
        { key: 'A', text: '创造一个人物，让他/她经历各种狗血或史诗剧情', next: 'A5', score: { FR: 3 } },
        { key: 'B', text: '设计反转！让读者/听众“卧槽”是我的快乐源泉', next: 'A5', score: { FR: 3 } },
        { key: 'C', text: '用语言描摹一个场景，反复推敲用什么词最“对”', next: 'A5', score: { FR: 2 } },
        { key: 'D', text: '其实我不编故事，我热爱分析书里的逻辑漏洞并暗自得意', next: 'A5', score: { FL: 2 } },
        { key: 'E', text: '发呆的时候在想宇宙、人生意义、或者“我刚才是不是说错话了”', next: 'A5', score: { FL: 1 } }
      ] },
    A4: { id: 'A4', dim: 'F', prompt: '（追问创作/辩论派）你创作或表达时，最让你兴奋的是什么？',
      options: [
        { key: 'A', text: '把脑袋里的画面变成现实（画出来/弹出来/写出来），像魔法', next: 'A5', score: { FR: 3 } },
        { key: 'B', text: '让别人看了/听了之后产生某种情绪，影响他们的内心', next: 'A5', score: { FR: 2 } },
        { key: 'C', text: '不断打磨细节，直到作品“完美”到不忍直视', next: 'A5', score: { FL: 2 } },
        { key: 'D', text: '其实我创作/辩论是为了表达一个想法/观点，内容大于形式', next: 'A5', score: { FL: 2 } },
        { key: 'E', text: '赢。辩论就是为了赢。承认吧，赢了的感觉太爽了', next: 'A5', score: { FR: 1 } }
      ] },
    A5: { id: 'A5', dim: 'F', prompt: '（心流收束题·升级版）做那件事的时候，你更像以下哪种状态？',
      options: [
        { key: 'A', text: '忘我，外界一切消失，有人叫我我都听不见（是真听不见）', next: 'B1', score: { FL: 3 } },
        { key: 'B', text: '很专注，但脑子里还在盘算“接下来怎么做更优雅”', next: 'B1', score: { FL: 2 } },
        { key: 'C', text: '边做边想跟人分享，“你过来看我这个！”——没人看我就不太得劲', next: 'B1', score: { FR: 3 } },
        { key: 'D', text: '做的时候脑子里在跟一个假想的观众/对手对话', next: 'B1', score: { FR: 2 } },
        { key: 'E', text: '其实我做那件事的目的是——逃避写作业/逃避练琴/逃避另一件事', next: 'B1', score: { FL: 1 } }
      ] },
    B1: { id: 'B1', dim: 'S', prompt: '以下哪个是你从小被批评得最多、但又“死性不改”的特点？（选最冤的那个）',
      options: [
        { key: 'A', text: '话太多/太爱接话茬/上课讲话，老师点名专业户', next: 'B2', score: {} },
        { key: 'B', text: '太爱走神、做白日梦、眼神涣散，灵魂已出窍', next: 'B3', score: {} },
        { key: 'C', text: '东西乱放、房间像被轰炸过、永远在找东西', next: 'B4', score: {} },
        { key: 'D', text: '太较真/杠精/认死理/不懂变通，把天聊死专业户', next: 'B4', score: {} },
        { key: 'E', text: '太害羞/不爱叫人/不合群，亲戚眼中的“闷葫芦”', next: 'B4', score: {} },
        { key: 'F', text: '太敏感/想太多/别人一句话我能脑补一部连续剧', next: 'B4', score: {} },
        { key: 'G', text: '好像没什么特别被批评的，我可能是别人家的孩子（凡尔赛本赛）', next: 'C1', score: {} }
      ] },
    B2: { id: 'B2', dim: 'S', prompt: '（追问话多派）你话多的时候，到底是出于什么“病”？',
      options: [
        { key: 'A', text: '脑袋里想法太多，像有人按了快进键，不吐不快', next: 'B5', score: { SL: 3 } },
        { key: 'B', text: '怕冷场！空气突然安静对我来说就是恐怖片', next: 'B5', score: { SR: 3 } },
        { key: 'C', text: '我需要通过说话来思考——说出来才知道自己在想什么', next: 'B5', score: { SL: 2 } },
        { key: 'D', text: '管不住嘴，说完就后悔，但下次还敢', next: 'B5', score: { SR: 1 } },
        { key: 'E', text: '其实我话不多，是别人话太少，显得我话多（强行挽尊）', next: 'B5', score: { SL: 1 } }
      ] },
    B3: { id: 'B3', dim: 'S', prompt: '（追问走神派）你走神的时候，脑子里究竟在干嘛？',
      options: [
        { key: 'A', text: '各种“如果……会怎样”的推演，比如“如果我刚才说了那句话会怎样”', next: 'B5', score: { SL: 3 } },
        { key: 'B', text: '回忆过去的事，重新复盘，“当时我要是这么回就好了！”', next: 'B5', score: { SL: 2 } },
        { key: 'C', text: '幻想未来，做白日梦，我已经在脑海里过完了辉煌的一生', next: 'B5', score: { SR: 2 } },
        { key: 'D', text: '其实不是走神，是在想手头问题的另一种解法，只是看起来像发呆', next: 'B5', score: { SL: 3 } },
        { key: 'E', text: '走神的时候在观察别人——“你看那个人，他肯定在想……”', next: 'B5', score: { SR: 2 } }
      ] },
    B4: { id: 'B4', dim: 'S', prompt: '（追问其他类型）被批评的时候，你内心真实的 OS 是？',
      options: [
        { key: 'A', text: '“我只是想把事情做对/搞清楚” —— 这也有错？（较真版）', next: 'B5', score: { SL: 3 } },
        { key: 'B', text: '“我觉得他们太草率了，这明明有问题！”（较真加强版）', next: 'B5', score: { SL: 3 } },
        { key: 'C', text: '“不是害羞，是不想跟不熟的人硬聊，这很合理”（害羞版）', next: 'B5', score: { SR: 2 } },
        { key: 'D', text: '“其实我也想合群，但说什么都感觉不对”（害羞版）', next: 'B5', score: { SR: 2 } },
        { key: 'E', text: '“东西乱怎么了？我乱中有序！你们不懂我的系统！”（乱放版）', next: 'B5', score: { SR: 1 } },
        { key: 'F', text: '“我想得多怎么了？你们想得太少了！”（敏感版）', next: 'B5', score: { SL: 3 } }
      ] },
    B5: { id: 'B5', dim: 'S', prompt: '（嫉妒追问·升级版）你有没有长期羡慕过某种“别人家的特质”？',
      options: [
        { key: 'A', text: '羡慕那些天生会社交、人见人爱、自来熟的人', next: 'B6', score: {} },
        { key: 'B', text: '羡慕那些做事有条理、执行力超强、从不拖延的人', next: 'B6', score: {} },
        { key: 'C', text: '羡慕那些才华横溢、有创意、随手一搞就是作品的人', next: 'B6', score: {} },
        { key: 'D', text: '羡慕那些心态好、从不焦虑、睡觉不失眠的人', next: 'B6', score: {} },
        { key: 'E', text: '羡慕那些有“钝感力”的人——不那么敏感、不那么容易受伤', next: 'B6', score: {} },
        { key: 'F', text: '好像没有特别羡慕过谁，我挺满意自己的（真的吗？）', next: 'C1', score: {} }
      ] },
    B6: { id: 'B6', dim: 'S', prompt: '（追问核心渴望·升级版）如果把那个特质“偷”过来，你最想用来干什么？',
      options: [
        { key: 'A', text: '用它来影响/帮助更多人——我觉得我有好东西想分享', next: 'C1', score: { SR: 3 } },
        { key: 'B', text: '用它来完成一个我一直想做的项目/作品——就差这个能力了', next: 'C1', score: { SL: 3 } },
        { key: 'C', text: '用它来让自己活得更轻松、不内耗——真的累了', next: 'C1', score: { SR: 2 } },
        { key: 'D', text: '用它来证明自己——给某些人看看', next: 'C1', score: { SL: 2 } },
        { key: 'E', text: '只是单纯想拥有，像个收集癖，还没想好干什么', next: 'C1', score: { SR: 1 } }
      ] },
    C1: { id: 'C1', dim: 'E', prompt: '以下哪件事做完后，你身体可能累了，但精神上觉得“爽翻了”？',
      options: [
        { key: 'A', text: '跟人深度聊天/辩论/推演，碰撞出火花，感觉大脑在燃烧', next: 'C3', score: {} },
        { key: 'B', text: '独自搞定一个复杂问题/难题，像通关了一个高难度游戏', next: 'C3', score: {} },
        { key: 'C', text: '完成一个创意作品/写出一篇好东西，看着成果傻笑', next: 'C3', score: {} },
        { key: 'D', text: '组织/协调一群人做成了一件事，像指挥了一场战役', next: 'C3', score: {} },
        { key: 'E', text: '运动/跳舞/体力劳动，身体累但脑子放空了', next: 'C3', score: {} },
        { key: 'F', text: '好像没有什么事能让我精神亢奋，我情绪一向稳定（过于稳定）', next: 'C2', score: {} }
      ] },
    C2: { id: 'C2', dim: 'E', prompt: '反过来，以下哪件事你做得挺好，但做完后“身体被掏空”？',
      options: [
        { key: 'A', text: '应付大量琐碎、重复的行政/文书工作，像西西弗斯推石头', next: 'C4', score: {} },
        { key: 'B', text: '跟大量陌生人社交/应酬/寒暄，脸笑僵了心也空了', next: 'C4', score: {} },
        { key: 'C', text: '在意见不合时强行妥协、维持表面和谐，憋出内伤', next: 'C4', score: {} },
        { key: 'D', text: '做一件不感兴趣但不得不做的事，大脑在抗议', next: 'C4', score: {} },
        { key: 'E', text: '长时间一个人待着，没人说话，感觉快发霉了', next: 'C4', score: {} },
        { key: 'F', text: '好像没有什么事会让我特别耗竭，我心态很好（羡慕你）', next: 'C4', score: {} }
      ] },
    C3: { id: 'C3', dim: 'E', prompt: '（追问回血细节·升级版）那件让你“爽翻了”的事，最核心让你爽的点是？',
      options: [
        { key: 'A', text: '灵光一闪、豁然开朗的“啊哈！”瞬间，比吃火锅还爽', next: 'D1', score: { EL: 3 } },
        { key: 'B', text: '自己的输出被别人认可/有回应，“原来我不是在自嗨”', next: 'D1', score: { ER: 3 } },
        { key: 'C', text: '过程本身的沉浸感，结果不重要，重要的是“进入了那个状态”', next: 'D1', score: { EL: 3 } },
        { key: 'D', text: '搞定了别人搞不定的事，有点小骄傲（承认吧，很爽）', next: 'D1', score: { EL: 2 } },
        { key: 'E', text: '和一起做的人产生了某种默契/共鸣，“你懂我！”', next: 'D1', score: { ER: 3 } },
        { key: 'F', text: '做完以后可以发朋友圈/跟人炫耀（是的，我肤浅我快乐）', next: 'C2', score: { ER: 2 } }
      ] },
    C4: { id: 'C4', dim: 'E', prompt: '（追问耗电细节·升级版）那件让你“被掏空”的事，最让你难受的部分是？',
      options: [
        { key: 'A', text: '太重复了，没有新意，像在吃没有味道的口香糖', next: 'D1', score: { EL: -1 } },
        { key: 'B', text: '要一直照顾别人的情绪/反应，像在走钢丝', next: 'D1', score: { ER: -1 } },
        { key: 'C', text: '感觉很“假”，不够真实，像在演一个不是自己的人', next: 'D1', score: { ER: -1 } },
        { key: 'D', text: '时间被占满，没法思考，脑子被按了暂停键', next: 'D1', score: { EL: -1 } },
        { key: 'E', text: '没有反馈，像一拳打在棉花上，不知道自己做得好不好', next: 'D1', score: { ER: -1 } }
      ] },
    D1: { id: 'D1', dim: 'U', prompt: '在工作或生活中，有没有哪类事让你觉得“这不是有手就行吗？”而别人却觉得挺难？',
      options: [
        { key: 'A', text: '快速看清一件事的本质/核心问题，别人还在绕圈子你已经到了终点', next: 'D2', score: {} },
        { key: 'B', text: '把复杂的事情讲清楚、让人听懂，像做翻译一样自然', next: 'D2', score: {} },
        { key: 'C', text: '发现别人没注意到的细节/错误，你有一双“找茬之眼”', next: 'D2', score: {} },
        { key: 'D', text: '想到别人想不到的解决方案/点子，你的脑回路比较奇怪', next: 'D2', score: {} },
        { key: 'E', text: '跟人打交道、快速建立信任，你不知道为什么大家愿意跟你说', next: 'D2', score: {} },
        { key: 'F', text: '好像没有，我觉得大家都很厉害，我平平无奇（真的吗？）', next: 'D3', score: {} }
      ] },
    D2: { id: 'D2', dim: 'U', prompt: '（追问·升级版）你做完那件事的时候，内心真正的独白是？',
      options: [
        { key: 'A', text: '“这不就是……吗？”——你觉得自己只是做了最基本的逻辑推演', next: 'D3', score: { UL: 3 } },
        { key: 'B', text: '“他们怎么还没看到？”——你有点不耐烦，但忍住了', next: 'D3', score: { UL: 2 } },
        { key: 'C', text: '“我好像也没做什么特别的事啊”——你是真的这么觉得', next: 'D3', score: { UL: 2 } },
        { key: 'D', text: '“其实我靠的是直觉”——你说不清自己怎么做到的', next: 'D3', score: { UR: 2 } },
        { key: 'E', text: '“可能因为我比较敏感吧”——你注意到了一些别人没注意的信号', next: 'D3', score: { UR: 3 } }
      ] },
    D3: { id: 'D3', dim: 'U', prompt: '（他人视角·升级搞怪版）你的同事/朋友通常会用一个什么词来形容你？',
      options: [
        { key: 'A', text: '“靠谱”“逻辑强”“理性”——像一台行走的计算机', next: 'D4', score: { UL: 2, EL: 1 } },
        { key: 'B', text: '“有想法”“有创意”“脑洞大”——你脑子里住了个外星人', next: 'D4', score: { UR: 2, FR: 1 } },
        { key: 'C', text: '“暖”“好聊”“会安慰人”——团队的情绪海绵', next: 'D4', score: { UR: 1, SR: 2 } },
        { key: 'D', text: '“执行力强”“快”“能搞定”——人形自走解决方案', next: 'D4', score: { UL: 2, EL: 1 } },
        { key: 'E', text: '“冷静”“观察者”“话不多”——房间里的猫，一切尽在掌握', next: 'D4', score: { UL: 2, SL: 1 } },
        { key: 'F', text: '“好奇怪”“搞不懂你”——但你挺喜欢这个评价的', next: 'D4', score: { UR: 2, FR: 1 } }
      ] },
    D4: { id: 'D4', dim: 'U', prompt: '以下哪个“怪癖”你觉得自己有？（选最接近的那个）',
      options: [
        { key: 'A', text: '看视频/文章一定要开1.5倍速或以上，正常速度太慢了', next: 'D5', score: { FL: 1 } },
        { key: 'B', text: '整理东西有自己的“体系”，别人看不懂但你自己秒找', next: 'D5', score: { FL: 1 } },
        { key: 'C', text: '喜欢给东西分类、打标签、做列表，整理了但从来没看过', next: 'D5', score: { UL: 1 } },
        { key: 'D', text: '看到错别字/排版不齐/图标没对齐就难受', next: 'D5', score: { SL: 1 } },
        { key: 'E', text: '喜欢自言自语，或者脑子里在跟自己对话', next: 'D5', score: { FR: 1 } },
        { key: 'F', text: '我没有任何怪癖，我是一个非常正常的人（你确定？）', next: 'D5', score: {} }
      ] },
    D5: { id: 'D5', dim: 'U', prompt: '深夜emo（或深夜亢奋）的时候，你通常在干嘛？',
      options: [
        { key: 'A', text: '复盘今天发生的事，分析“如果我当时XXX会怎样”', next: 'END', score: { SL: 2 } },
        { key: 'B', text: '规划未来，“五年后我要……”然后第二天全忘', next: 'END', score: { FR: 1 } },
        { key: 'C', text: '看/听一些很深的东西——哲学、宇宙、人生意义', next: 'END', score: { FL: 1 } },
        { key: 'D', text: '找人聊天，必须找人，不然会爆炸', next: 'END', score: { SR: 2 } },
        { key: 'E', text: '什么也没想，就是熬夜，单纯的熬夜', next: 'END', score: {} }
      ] }
  },

  /* 决胜题：仅当对应维度 L-R 差值 == 0（平局）时追加，选项给对应侧 +2 */
  tiebreakers: {
    F: { dim: 'F', prompt: '如果明天有一整天完全属于你，没有人打扰，你会最想——',
      options: [
        { key: 'L', text: '深挖一个好奇已久的问题，把它彻底搞懂（原理、逻辑、来龙去脉）', score: { FL: 2 } },
        { key: 'R', text: '做出一样能拿得出手的东西，表达出点什么（写 / 画 / 弹 / 做）', score: { FR: 2 } }
      ] },
    S: { dim: 'S', prompt: '如果凭空获得一种超能力，你更想要——',
      options: [
        { key: 'L', text: '一眼看透本质：复杂的事一眼看穿，谁也糊弄不了你', score: { SL: 2 } },
        { key: 'R', text: '走到哪都受欢迎：自来熟、人见人爱，大家天然愿意靠近你', score: { SR: 2 } }
      ] },
    E: { dim: 'E', prompt: '累了一整天，能让你真正「回血」的瞬间是——',
      options: [
        { key: 'L', text: '终于一个人了，安静待着，谁也不打扰', score: { EL: 2 } },
        { key: 'R', text: '找人说说话、聊一聊，能量就慢慢回来了', score: { ER: 2 } }
      ] },
    U: { dim: 'U', prompt: '朋友 / 同事最常找你帮忙、而且你几乎从不失手的是——',
      options: [
        { key: 'L', text: '把一团乱麻理清楚：找出问题在哪、逻辑哪里不对', score: { UL: 2 } },
        { key: 'R', text: '把一件事讲明白、说服别人：让大家都听懂然后点头', score: { UR: 2 } }
      ] }
  }
};

/* 启动页文案（治愈版 · 唯一版本） */
var START_COPY = {
  title: '🌸 天赋挖掘机',
  tagline: '少女，这不是考试。没有对错，只有“这说的就是我”。',
  paragraphs: [
    '这里没有 KPI，没有评分，没有“你应该怎样”。',
    '它们会帮你找到一件很重要的事——那个你一直以为“谁都会啊”的东西，其实是你独有的超能力。',
    '选你觉得“这说的就是我”的选项就好，不用想太多，你的第一反应最准 💜',
    '天赋是你身上最不会过期的东西，它只是安静地等了很久，等你看见它。'
  ],
  button: '✨ 我准备好了',
  footer: '🕐 约 5 分钟 · 🧩 十几道题 · 🎁 专属天赋说明书',
  shareHint: '💬 做完记得分享给你的闺蜜，看看她是什么天赋人格～'
};
