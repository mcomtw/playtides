"use strict";
const sourcesData = {
  "S01": [
    "內政部，東港迎王平安祭典，臺灣宗教文化地圖",
    "https://taiwangods.moi.gov.tw/html/cultural/3_0011.aspx?i=85",
    "歷史限制、文化資產資料與整體程序。"
  ],
  "S02": [
    "東港東隆宮，迎王祭典緣起",
    "https://66.org.tw/m2/m.php?category=x&id=1&m2id=7&mid=10",
    "廟方自述、準備與送王程序、偃旗息鼓等。"
  ],
  "S03": [
    "屏東縣政府2010年5月6日更名公告",
    "https://data.boch.gov.tw/upload/documents/2024-01-11/355bc314-3af1-4933-aaa7-b59f78bfb27a/%E5%85%AC%E5%91%8A%E3%80%8C%E6%9D%B1%E6%B8%AF%E8%BF%8E%E7%8E%8B%E5%B9%B3%E5%AE%89%E7%A5%AD%E5%85%B8%E3%80%8D.pdf",
    "燒王船只是祭典程序之一，正式正名依據。"
  ],
  "S04": [
    "中央社，2018年10月29日，東港迎王平安祭 吸引國際媒體報導",
    "https://www.cna.com.tw/news/aloc/201810290329.aspx",
    "2018時程、盧姓大千歲與祭典背景。"
  ],
  "S05": [
    "中央社，2018年11月4日，燒王船萬人歡送千歲爺 東港迎王祭圓滿落幕",
    "https://www.cna.com.tw/news/acul/201811040025.aspx",
    "2018送王日期、場所、準備；不把程序時間當點火分鐘。"
  ],
  "S06": [
    "東隆宮，2021年請水隨香與夯枷信眾人流分散防疫措施",
    "https://www.66.org.tw/m2_file/detail.php?category=x&id=1&m2id=20&mid=10&nid=7",
    "2021具體防疫與各日程序；人數限制需保留適用場合。"
  ],
  "S07": [
    "中央社，2021年10月31日，燒王船送千歲爺 東港迎王平安祭烈火中劃句點",
    "https://www.cna.com.tw/news/firstnews/202110310014.aspx",
    "2021送王與口罩參與背景；精確點火分鐘不作主線斷言。"
  ],
  "S08": [
    "東隆宮，2021辛丑正科東港迎王平安祭典宮廟遶境與參拜防疫措施",
    "https://www.66.org.tw/m2_file/detail.php?category=x&id=1&m2id=20&mid=10&nid=10",
    "隊伍間隔、分流、口罩與不邊走邊吃。"
  ],
  "S09": [
    "東隆宮，2024甲辰正科日期公告",
    "https://www.66.org.tw/m1_file/detail.php?category=x&id=1&mid=2&nid=121",
    "原定時程，須與颱風後更新分開顯示。"
  ],
  "S10": [
    "中央社，2024年10月1日，颱風山陀兒來襲 屏東東港迎王遶境全面停止",
    "https://www.cna.com.tw/news/aloc/202410010051.aspx",
    "10/1、10/2遶境調整，非全祭典取消。"
  ],
  "S11": [
    "中央社，2024年10月3日，東港平安迎王祭典中、農區遶境 擲筊請示不補辦",
    "https://www.cna.com.tw/news/aloc/202410030023.aspx",
    "不補辦兩區遶境與後續安排。"
  ],
  "S12": [
    "中央社，2024年10月5日，燒王船送千歲爺 東港迎王平安祭典落幕",
    "https://www.cna.com.tw/news/aloc/202410050031.aspx",
    "10/4遷船、10/5點火與倒桅時間。"
  ],
  "S13": [
    "陳淑華、蔡東祐（2021），東港王船沿革與承造工法保存調查，臺灣文獻72(1)，177–245",
    "https://ws.th.gov.tw/002/TH/tjpdf20241015/var/www/html/new_site/05publish/03publishquery/02journal/tj/401072105.pdf",
    "工藝、船型與師傅組織。船型學術用語不必全部塞進對話。"
  ],
  "S14": [
    "國家文化記憶庫，東港迎王平安祭典（文化資產條目）",
    "https://tcmb.culture.tw/zh-tw/detail?id=20100618000011&indexCode=BOCH_CountryCulture_51",
    "三桅、海邊定位、相關程序與史實補充。"
  ],
  "S15": [
    "國史館臺灣文獻館，臺灣民俗文物辭典「東港王船祭典物品」",
    "https://dict.th.gov.tw/detailPage.aspx?Ca=299&ID=1440",
    "添載與物件解說，不把遊戲私人紀念物任意加上王船。"
  ],
  "S16": [
    "歷史祭典交通建議PDF（2009，作旁證，不當2018官方班表）",
    "https://georgehbalazs.com/wp-content/uploads/2024/05/2009-Send-Off-The-Kings-Ship-1.pdf",
    "林邊下車再陸路前往東港的交通可行性；本作具體接送是虛構家庭安排。"
  ],
  "S17": [
    "陳淑華、蔡東祐（2016），己丑正科東港迎王與七角頭轎班的傳承，臺灣文獻67(4)，157–204",
    "https://toaj.stpi.niar.org.tw/index/journal/volume/article/4b1141f989888a8701899aa511a1047e",
    "七角頭轎班的組織與傳承，參考論文摘要。"
  ],
  "S18": [
    "台視新聞，2021年10月31日，東港迎王祭重頭戲 凌晨燒王船「送王」",
    "https://news.ttv.com.tw/news/11010310006000N",
    "2021封府大千歲稱謂。"
  ],
  "S19": [
    "民視新聞，2021年10月31日，東港迎王祭重頭戲登場 數萬信眾手機紀錄「燒王船」驚嘆連連",
    "https://www.ftvnews.com.tw/news/detail/2021A31U04M1",
    "與其他報導對照送王／點火時間表述，故本作2021使用清晨而不硬訂分鐘。"
  ],
  "S20": [
    "中央社，2024年9月28日，屏東東港迎王祭典請王 本科大千歲降臨賜福",
    "https://www.cna.com.tw/news/aloc/202409280193.aspx",
    "2024鄭府大千歲。"
  ],
  "S22": ["交通部觀光署大鵬灣國家風景區管理處，東港迎王平安祭典", "https://www.dbnsa.gov.tw/zh-tw/Experience/Articles?a=127", "七角頭轎班與船具分工。"],
  "S23": ["自由時報，2026年7月7日，王爺公搭SpaceX升空 台灣民俗首度前進太空", "https://news.ltn.com.tw/news/life/breakingnews/5497158", "2026年東港迎王王船餘木搭載台灣自主研發立方衛星，隨SpaceX Falcon 9火箭升空之片尾彩蛋取材。"],
  "S21": [
    "中央社，2024年12月27日，屏東王船文化館開幕",
    "https://www.cna.com.tw/news/acul/202412270233.aspx",
    "確認9至10月遊戲時間不能讓玩家走進已正式開館的文化館。"
  ]
};
Object.assign(sourcesData,{
  F01:['臺灣民俗文物辭典，東港王船祭','https://dict.th.gov.tw/detailPage.aspx?Ca=299&ID=1440','三年一科、王船添載與送王。'],
  F02:['國家文化記憶庫，等待神臨（請水）','https://tcmb.culture.tw/zh-tw/detail?id=28310047755&indexCode=MOCCOLLECTIONS','請水與迎送代天巡狩千歲爺。']
});

(function lockMobileZoom(){
  document.addEventListener('gesturestart', e => e.preventDefault(), {passive:false});
  document.addEventListener('gesturechange', e => e.preventDefault(), {passive:false});
  document.addEventListener('gestureend', e => e.preventDefault(), {passive:false});
  document.addEventListener('touchmove', e => {
    if (e.touches && e.touches.length > 1) e.preventDefault();
  }, {passive:false});
  let lastTouchEnd = 0;
  document.addEventListener('touchend', e => {
    if(e.target?.closest?.('.tide-puzzle,.tide-note'))return;
    const now = Date.now();
    if (now - lastTouchEnd <= 300) e.preventDefault();
    lastTouchEnd = now;
  }, {passive:false});
})();

const actors = {
  grandpa:'阿公', aunt:'姑姑', guide:'淑琴姐・導覽志工', craft:'榮和師・造船師傅',
  crew:'阿哲・轎班人員', child:'表妹', kid:'表弟', mother:'姑姑', player:'我・林予安',
  phone:'手機訊息', train:'列車廣播', thought:'我・心裡想',action:'動作',noticeText:'街口公告',note:'我・心裡想', narrator:'林予安的回憶'
};
const years={2018:'戊戌正科',2021:'辛丑正科',2023:'轉｜思念',2024:'甲辰正科'};
const present=(person,x,z,options={})=>({person,x,z,...options});
const say=(speaker,text,extra={})=>({speaker,text,...extra});
const item=(id,label,x,z,extra={})=>({id,label,x,z,y:1.25,range:3.35,...extra});

const lessons=[
  {id:'names',title:'迎王與燒王船',text:'東港東隆宮每三年一科舉辦東港迎王平安祭典。清代已有相關信仰脈絡，確切的祭典起始年代待考。整體祭典有請水、出巡、王船法會、遷船與送王等程序。燒王船屬於最後的送王。屏東縣於2010年公告正式名稱。',sources:['S01','S02','S03']},
  {id:'craft',title:'做一艘船的人',text:'東港王船早年以竹架紙糊，1973年起改為木造。外型參考中式古帆船，製造過程運用地方木造漁船技術。每一科重新打造，由不同工藝人分工。',sources:['S13','S14']},
  {id:'procession',title:'陸上行舟與七角頭',text:'遷船一般在送王前一日進行，船沿街遶行，信眾得以膜拜、祭改與添載。東港七角頭轎班與地方宮廟、王船組等各有職務。當科職司依籌備安排，不由觀眾指定。',sources:['S02','S14','S17','S22']},
  {id:'pandemic',title:'2021年的參與安排',text:'辛丑正科期間有口罩、分流與隊伍間隔等防疫安排。10月24日請水的公告另對會場容留和隊伍參與加以限制。後段遷船和送王仍有觀眾。請看清公告適用日期、場地與活動。',sources:['S06','S07','S08']},
  {id:'typhoon',title:'2024年山陀兒與時程異動',text:'甲辰正科原定9月28日至10月5日。因山陀兒颱風，原10月1日中區與2日農區遶境停止，廟方其後說明不補辦。10月4日遷船遶境，10月5日送王完成。',sources:['S09','S10','S11','S12']},
  {id:'farewell',title:'送王與安靜離場',text:'送王時，職司人員在海邊安置王船、立桅掛帆，辦理相關禮儀。在信仰中，焚化象徵恭送代天巡狩千歲爺回天庭，也寄託驅瘟除煞、合境平安的心願。廟方記述王駕離境後偃旗息鼓。',sources:['S02','S14','S15']},
  {id:'voices',title:'誰來解釋迎王',text:'研究者曾以送瘟與王爺信仰解釋東港迎王，在地傳承者也強調迎接代天巡狩、轎班與聚落世代的承擔。這些說法出自不同位置，可連同工藝工作者、參與者的觀點一起閱讀。',sources:['S01','S13','S17']}
];

const story = [
  {
    "id": "street18",
    "year": 2018,
    "date": "11月3日・午後",
    "zone": "street",
    "style": "day",
    "title": "回到東港",
    "goal": "找到阿公和表妹，記下這次回來的第 1 個片段。",
    "spawn": [
      -4.6,
      1,
      0.06,
      -0.013
    ],
    "entry": [
      {
        "speaker": "aunt",
        "text": "等等相機顧好，自己也要顧好喔！別拍到忘記吃飯，晚上家裡有煮你的份。",
        "voice": "S012"
      },
      {
        "speaker": "aunt",
        "text": "啊！阿公先到了啦！看到無？那裡一直揮手的啊！",
        "voice": "S013"
      }
    ],
    "actors": [
      {
        "person": "grandpa",
        "x": -4.7,
        "z": 7.2,
        "pose": "wave"
      },
      {
        "person": "child",
        "x": -2.1,
        "z": 11.5
      },
      {
        "person": "mother",
        "x": 2.8,
        "z": 22.8,
        "angle": 0.25,
        "solid": false
      }
    ],
    "targets": [
      {
        "id": "book",
        "label": "和阿公說話",
        "x": -4.7,
        "z": 7.2,
        "y": 1.25,
        "range": 3.35,
        "person": "grandpa",
        "required": true,
        "lesson": "names",
        "lines": [
          {
            "speaker": "grandpa",
            "text": "予安！這裡！你上次電話說要回來拍什麼？",
            "voice": "S014"
          },
          {
            "speaker": "player",
            "text": "阿公，老師要我們拍家鄉的特點，我連王船都不知道，要從哪裡開始拍啊？",
            "voice": "S015"
          },
          {
            "speaker": "grandpa",
            "text": "送王爺回去搭的船，大家就叫它王船啊。走！我帶你去看。這本相冊給你，照片洗出來可以放。",
            "voice": "S016"
          },
          {
            "speaker": "action",
            "text": "（我接過藍布相冊，相冊的邊角都磨白了。）"
          }
        ]
      },
      {
        "id": "hello",
        "label": "和表妹打招呼",
        "x": -2.1,
        "z": 11.5,
        "y": 1.25,
        "range": 3.35,
        "person": "child",
        "required": true,
        "needs": [
          "book"
        ],
        "lines": [
          {
            "speaker": "child",
            "text": "欸，阿公一直講到你，問你什麼時候會回來。",
            "voice": "S018"
          },
          {
            "speaker": "player",
            "text": "對啊，表妹好久不見！剛剛走來聽見大家都在說迎王耶，是在迎誰啊？",
            "voice": "S019"
          },
          {
            "speaker": "child",
            "text": "千歲爺啊！上禮拜我跟阿母去海邊等。她說去海邊迎祂，叫做請水。",
            "voice": "S020"
          },
          {
            "speaker": "player",
            "text": "難怪我今天來只看到船。那下次我也想跟你還有姑姑一起去海邊。",
            "voice": "S021"
          },
          {
            "speaker": "child",
            "text": "好啊，那你先到船那邊，我去叫阿母。",
            "voice": "S022"
          }
        ]
      },
      {
        "id": "sign",
        "label": "看祭典資訊",
        "x": 5.2,
        "z": 9,
        "y": 1.25,
        "range": 3.35,
        "lines": [
          {
            "speaker": "noticeText",
            "text": "戊戌正科｜10 月 28 日請水，11 月 3 日遷船，11 月 4 日清晨送王。"
          }
        ],
        "lesson": "names"
      }
    ],
    "exit": "沿街前往東隆宮外圍",
    "countdown": "迎王第 7 天（遷船日）・距離送王還有 1 天"
  },
  {
    "id": "craft18",
    "year": 2018,
    "date": "11月3日・午後",
    "zone": "temple",
    "style": "day",
    "title": "做一艘船的人",
    "goal": "先找淑琴姐聊聊迎王的由來，再沿著王船看船殼、彩繪和桅帆，最後向榮和師請教。",
    "spawn": [
      -6.2,
      15,
      0.14,
      0.025
    ],
    "boat": true,
    "actors": [
      {
        "person": "craft",
        "x": -5.9,
        "z": 34.3
      },
      {
        "person": "guide",
        "x": -6.1,
        "z": 22.3
      }
    ],
    "targets": [
      {
        "id": "history",
        "label": "問淑琴姐迎王的由來",
        "x": -6.1,
        "z": 22.3,
        "y": 1.25,
        "range": 3.35,
        "person": "guide",
        "lesson": "voices",
        "lines": [
          {
            "speaker": "guide",
            "text": "屏東東港迎王平安祭典包含「從請水、遶境到凌晨送王」3 個環節，今年 2018 年是在 10 月 28 日、11 月 3 日、11 月 4 日。今天剛好是遶境和王船法會，結束後就要舉行遷船儀式。",
            "voice": "S032"
          },
          {
            "speaker": "player",
            "text": "淑琴姐，大家說的「代天巡狩」是什麼意思啊？",
            "voice": "S033"
          },
          {
            "speaker": "guide",
            "text": "就是千歲爺替天巡察。東港人迎王爺來巡一巡，也求一家大小平安。",
            "voice": "S034"
          },
          {
            "speaker": "player",
            "text": "所以才叫「迎王」喔？",
            "voice": "S035"
          },
          {
            "speaker": "guide",
            "text": "對啊！你要是只拍最後送王，就少了前頭大家迎祂來的那幾天重要儀式。",
            "voice": "S036"
          }
        ],
        "required": true
      },
      {
        "id": "hull",
        "label": "看木造船殼",
        "x": -1.45,
        "z": 25.7,
        "y": 1.65,
        "range": 3.35,
        "required": true,
        "lines": [
          {
            "speaker": "thought",
            "text": "從這裡看，船頭翹得好高。我蹲低一點，木頭的接縫就看得到了。",
            "voice": "S024"
          }
        ],
        "needs": [
          "history"
        ]
      },
      {
        "id": "paint",
        "label": "看船舷彩繪",
        "x": -1.42,
        "z": 29.7,
        "y": 2,
        "range": 3.35,
        "required": true,
        "lines": [
          {
            "speaker": "thought",
            "text": "剛剛以為紅紅的一整條，走近才看到金線。這麼細，是怎麼畫上去的啊？",
            "voice": "S025"
          }
        ],
        "needs": [
          "history"
        ]
      },
      {
        "id": "rig",
        "label": "看收整的桅帆",
        "x": -1.4,
        "z": 33,
        "y": 2.15,
        "range": 3.35,
        "required": true,
        "lines": [
          {
            "speaker": "thought",
            "text": "奇怪，帆呢？剛才照片裡面明明有啊，等一下問問師傅好了。",
            "voice": "S026"
          }
        ],
        "needs": [
          "history"
        ]
      },
      {
        "id": "explain",
        "label": "向榮和師請教",
        "x": -5.9,
        "z": 34.3,
        "y": 1.25,
        "range": 3.35,
        "person": "craft",
        "required": true,
        "needs": [
          "hull",
          "paint",
          "rig"
        ],
        "lesson": "craft",
        "lines": [
          {
            "speaker": "player",
            "text": "榮和師，那麼厚的木板是怎麼彎成船的形狀的？",
            "archiveId": "hullCurve",
            "voice": "S027"
          },
          {
            "speaker": "craft",
            "text": "當然是一塊一塊合上去的啊。以前啊，港裡做木船也是這樣。你往旁邊移一點，欸，看得見那條縫嗎？",
            "voice": "S028"
          },
          {
            "speaker": "player",
            "text": "有耶！那帆呢？我以為現在就會掛上去。",
            "voice": "S029"
          },
          {
            "speaker": "craft",
            "text": "街上還要過電線啦，等船到了海邊，才把桅杆立起來，把帆掛上去。",
            "voice": "S030"
          },
          {
            "speaker": "player",
            "text": "那我要拍 2 張。1 張現在，1 張明天。",
            "voice": "S031"
          }
        ]
      }
    ],
    "exit": "沿側道觀看陸上行舟",
    "countdown": "迎王第 7 天（遷船日）・距離送王還有 1 天"
  },
  {
    "id": "walk18",
    "year": 2018,
    "date": "11月3日・傍晚前",
    "zone": "street",
    "style": "eve",
    "title": "陸上行舟",
    "goal": "向阿哲哥確認站位，在人群前排和阿公留下第 1 張照片。",
    "spawn": [
      -5.5,
      7,
      -0.04,
      0
    ],
    "boat": true,
    "actors": [
      {
        "person": "crew",
        "x": -5.65,
        "z": 12.5
      },
      {
        "person": "grandpa",
        "x": -2.1,
        "z": 24,
        "angle": 0.5
      }
    ],
    "targets": [
      {
        "id": "watch",
        "label": "向阿哲確認站位",
        "x": -5.65,
        "z": 12.5,
        "y": 1.25,
        "range": 3.35,
        "person": "crew",
        "required": true,
        "lesson": "procession",
        "roll": true,
        "lines": [
          {
            "speaker": "crew",
            "text": "欸，來來來喔！你那個想拍船的齁，要站我這邊啦。你那個繩子，等一下會從你腳邊經過喔。",
            "voice": "S037"
          },
          {
            "speaker": "player",
            "text": "謝啦，阿哲哥。原來船真的在街上走耶，但前面那些人怎麼穿著不同的顏色啊？",
            "voice": "S038"
          },
          {
            "speaker": "crew",
            "text": "不同角頭的轎班啊，有人顧轎、有人顧船具。你先等一下，繩尾過了我叫你。",
            "voice": "S039"
          }
        ]
      },
      {
        "id": "photo",
        "label": "和阿公、王船一起自拍",
        "x": -2.1,
        "z": 24,
        "y": 1.25,
        "range": 3.35,
        "person": "grandpa",
        "required": true,
        "needs": [
          "watch"
        ],
        "photo": true,
        "shot": [
          -4.4,
          20.55,
          -1.55,
          1.22,
          25.1
        ],
        "caption": "阿公的手，和街上的王船",
        "lines": [
          {
            "speaker": "grandpa",
            "text": "予安，靠我這邊點！這個角度船頭剛好露出來。",
            "voice": "S040"
          },
          {
            "speaker": "player",
            "text": "真的耶，阿公你看鏡頭啦，你一直在看船。",
            "voice": "S041"
          },
          {
            "speaker": "grandpa",
            "text": "我當然也是來看船的啊！好啦好啦，要拍囉。",
            "voice": "S042"
          }
        ]
      }
    ],
    "exit": "跟阿公回家吃飯",
    "countdown": "迎王第 7 天（遷船日）・距離送王還有 1 天"
  },
  {
    "id": "home18",
    "year": 2018,
    "date": "11月3日・晚上",
    "zone": "house",
    "style": "house",
    "title": "今晚有飯湯",
    "goal": "到餐桌吃飯，和阿公約好下一次。",
    "spawn": [
      -3.05,
      0.9,
      0.24,
      0
    ],
    "actors": [
      {
        "person": "aunt",
        "x": 3.85,
        "z": 8.35,
        "angle": 3.141592653589793,
        "pose": "cook"
      },
      {
        "person": "grandpa",
        "x": -3.12,
        "z": 7.52,
        "seated": false
      }
    ],
    "targets": [
      {
        "id": "supper",
        "label": "坐下吃飯湯",
        "x": -1.45,
        "z": 4.56,
        "y": 0.98,
        "range": 3.35,
        "required": true,
        "lines": [
          {
            "speaker": "aunt",
            "text": "來，先喝一口，幫我試一下。",
            "voice": "S045"
          },
          {
            "speaker": "player",
            "text": "剛剛好。姑姑，鍋裡有沒有芋頭啊？幫我留一塊。",
            "voice": "S046"
          },
          {
            "speaker": "aunt",
            "text": "有啦，知道你喜歡，哪次沒有給你留？",
            "voice": "S047"
          }
        ]
      },
      {
        "id": "stitch",
        "label": "拿飯桌上的藍線給阿公",
        "x": 0.65,
        "z": 5.12,
        "y": 1.25,
        "range": 3.35,
        "required": true,
        "needs": [
          "supper"
        ],
        "lines": [
          {
            "speaker": "action",
            "text": "（車票從相冊裡滑了出來，書角還拖著一截藍線。）"
          },
          {
            "speaker": "grandpa",
            "text": "等咧！先別拉！你小時候的車票也是這樣，到家就掉一地。",
            "voice": "S049"
          },
          {
            "speaker": "player",
            "text": "你還記得喔？這條線這麼短，夠綁嗎？",
            "voice": "S050"
          },
          {
            "speaker": "grandpa",
            "text": "有夠啦！你先選要把什麼夾進第 1 頁，等咧合起來再把整本綁好，就不會再掉了。",
            "voice": "S051"
          },
          {
            "speaker": "thought",
            "text": "原來這條藍線是用來把整本相冊好好捆起來收納的。",
            "voice": "S052"
          }
        ],
        "choice": {
          "question": "第 1 頁空著，你想夾進什麼？",
          "options": [
            "那張折了角的林邊車票",
            "姑姑寫著晚餐菜色的小紙條"
          ],
          "effect": "keepsake"
        }
      },
      {
        "id": "promise",
        "label": "和阿公說話",
        "x": -2.65,
        "z": 6.45,
        "y": 1.25,
        "range": 3.35,
        "person": "grandpa",
        "required": true,
        "needs": [
          "stitch"
        ],
        "lines": [
          {
            "speaker": "grandpa",
            "text": "船頭有拍進去嗎？拿過來我看一下。",
            "voice": "S054"
          },
          {
            "speaker": "player",
            "text": "有啦，你看。明年同一個地方，我們再拍一張？",
            "voice": "S055"
          },
          {
            "speaker": "grandpa",
            "text": "明年你回來吃飯當然好！要看迎王，要等三年喔。東港這裡三年辦一次，我們叫做「三年一科」！",
            "voice": "S056"
          },
          {
            "speaker": "player",
            "text": "今年 2018……那下次是 2021。好～跟你約好了！",
            "voice": "S057"
          },
          {
            "speaker": "grandpa",
            "text": "好啊。下次你靠過來點。你看！這張你只拍到半張臉。",
            "voice": "S058"
          }
        ]
      },
      {
        "id": "tools",
        "label": "看阿公的木工工具",
        "x": -4.9,
        "z": 8.55,
        "y": 1.5,
        "range": 3.35,
        "lesson": "craft",
        "lines": [
          {
            "speaker": "player",
            "text": "阿公，這把尺的刻度都快看不見了，你怎麼還在用？",
            "voice": "S059"
          },
          {
            "speaker": "grandpa",
            "text": "手摸慣了啊。這幾年手比較沒力、不太聽使喚，反而是這把缺了一角的舊尺，不用看也知道拿的是哪一頭。",
            "voice": "S060"
          }
        ]
      }
    ],
    "exit": "等到11月4日清晨",
    "entry": [
      {
        "speaker": "action",
        "text": "（一開門就聞到飯菜的香味。姑姑正站在爐邊掀開鍋蓋。）"
      },
      {
        "speaker": "aunt",
        "text": "來！洗手吃飯。相機先掛好，等一下湯潑到，你就要心疼！",
        "voice": "S044"
      }
    ],
    "countdown": "迎王第 7 天（遷船夜）・距離送王還有 1 天"
  },
  {
    "id": "sea18",
    "year": 2018,
    "date": "11月4日・清晨",
    "zone": "sea",
    "style": "night",
    "title": "第一次送王",
    "goal": "到觀賞區和阿公會合，從海邊看一次完整的送行。",
    "spawn": [
      0.28,
      0.65,
      0.02,
      0
    ],
    "actors": [
      {
        "person": "grandpa",
        "x": -2,
        "z": 11.8,
        "angle": 0.25
      },
      {
        "person": "guide",
        "x": 2.6,
        "z": 9.3
      }
    ],
    "targets": [
      {
        "id": "send",
        "label": "和阿公等候送王",
        "x": -2,
        "z": 11.8,
        "y": 1.25,
        "range": 3.35,
        "person": "grandpa",
        "required": true,
        "ritual": true,
        "lesson": "farewell",
        "lines": [
          {
            "speaker": "player",
            "text": "淑琴姐，昨天船上還空空的，今天晚上怎麼多了這麼多東西啊？",
            "voice": "S061"
          },
          {
            "speaker": "guide",
            "text": "要送千歲爺回天庭了啊！出門要帶吃的、喝的、用的，大家也替船備了一份，這是「添載」。",
            "voice": "S062"
          },
          {
            "speaker": "grandpa",
            "text": "予安，先把相機放一放。你聽！海浪的聲音……",
            "voice": "S063"
          }
        ]
      }
    ],
    "end": [
      {
        "speaker": "grandpa",
        "text": "鞋子脫下來倒一倒！沙子帶回家，你姑姑要唸了！",
        "voice": "S064"
      },
      {
        "speaker": "player",
        "text": "阿公，巷口的早餐店開了，好久沒有吃！",
        "voice": "S065"
      }
    ],
    "exit": "三年後・2021",
    "countdown": "迎王第 8 天（送王清晨）・恭送王駕回天庭"
  },
  {
    "id": "home21",
    "year": 2021,
    "date": "10月30日・午後",
    "zone": "house",
    "style": "house",
    "title": "今年，阿公在家",
    "goal": "看完新聞，和阿公拍張照，再戴好口罩出門。",
    "spawn": [
      -3.35,
      0.55,
      0.22,
      0
    ],
    "actors": [
      {
        "person": "grandpa",
        "x": -2.65,
        "z": 6.65,
        "seated": true,
        "masked": false,
        "angle": 0
      },
      {
        "person": "aunt",
        "x": 3.4,
        "z": 8.25
      }
    ],
    "targets": [
      {
        "id": "tv21",
        "label": "到客廳看防疫新聞",
        "x": 5.4,
        "z": 2.82,
        "y": 1.45,
        "range": 3.35,
        "required": true,
        "lines": [
          {
            "speaker": "電視新聞",
            "text": "今天東港遷船，現場分流觀禮。提醒到場的民眾戴好口罩，依志工引導依序入場。",
            "device": "tv",
            "voice": "S069"
          },
          {
            "speaker": "grandpa",
            "text": "你看！船邊那頂帽子像不像榮和的？唉，鏡頭又轉走了……",
            "voice": "S070"
          },
          {
            "speaker": "player",
            "text": "免驚！我去現場幫你找本人啦！看到他，要帶什麼話給他嗎？",
            "voice": "S071"
          },
          {
            "speaker": "grandpa",
            "text": "問他飯有沒有好好吃，他一忙就忘了…老是這樣……唉……",
            "voice": "S072"
          }
        ]
      },
      {
        "id": "pose",
        "label": "坐到阿公旁邊自拍",
        "x": -2.65,
        "z": 6.65,
        "y": 1.25,
        "range": 3.35,
        "person": "grandpa",
        "required": true,
        "needs": [
          "tv21"
        ],
        "photo": true,
        "shot": [
          -1.05,
          4.3,
          -2.65,
          1.1,
          6.65
        ],
        "caption": "在家裡等我的阿公",
        "lines": [
          {
            "speaker": "grandpa",
            "text": "真歹勢，今仔日你就替我行這逝，我這雙跤行到路口就開始痠。",
            "voice": "S075"
          },
          {
            "speaker": "player",
            "text": "阿公，那我們那個時候約好的照片要怎麼辦？",
            "voice": "S076"
          },
          {
            "speaker": "grandpa",
            "text": "（無奈地笑笑）",
            "voice": "S077"
          },
          {
            "speaker": "grandpa",
            "text": "都 3 年啦！拍照嘛，坐我旁邊都一樣能拍啦。",
            "voice": "S078"
          },
          {
            "speaker": "player",
            "text": "好，等我切前鏡頭。這樣看得到嗎？",
            "voice": "S079"
          },
          {
            "speaker": "grandpa",
            "text": "你怎麼又剩半張臉了啦，跟 3 年前那次一樣。",
            "voice": "S080"
          },
          {
            "speaker": "player",
            "text": "有了！阿公，比個讚。",
            "voice": "S081"
          }
        ]
      },
      {
        "id": "mask",
        "label": "出門前戴好口罩",
        "x": 0.47,
        "z": 5.04,
        "y": 1,
        "range": 3.35,
        "required": true,
        "lesson": "pandemic",
        "lines": [
          {
            "speaker": "aunt",
            "text": "別急著走！桌上 2 個口罩，1 個戴著，另 1 個帶在身上。",
            "voice": "S073"
          },
          {
            "speaker": "action",
            "text": "（我戴好口罩，把備用的那個放進背包。）"
          }
        ],
        "needs": [
          "pose"
        ]
      }
    ],
    "exit": "依防疫引導前往觀賞區",
    "countdown": "迎王第 7 天（遷船日）・距離送王還有 1 天"
  },
  {
    "id": "flow21",
    "year": 2021,
    "date": "10月30日・午後",
    "zone": "temple",
    "style": "day",
    "title": "今年留一點空間",
    "goal": "看引導資訊，確認隊伍與觀眾分流，選擇觀賞點。",
    "spawn": [
      -5.55,
      2,
      0.1,
      0
    ],
    "boat": true,
    "actors": [
      {
        "person": "guide",
        "x": -5.35,
        "z": 11.42
      },
      {
        "person": "crew",
        "x": -4.6,
        "z": 23.15
      }
    ],
    "targets": [
      {
        "id": "guide",
        "label": "詢問防疫安排",
        "x": -5.35,
        "z": 11.42,
        "y": 1.25,
        "range": 3.35,
        "person": "guide",
        "required": true,
        "lesson": "pandemic",
        "lines": [
          {
            "speaker": "player",
            "text": "淑琴姐，我看到上禮拜的公告，還以為今天也進不來。",
            "voice": "S082"
          },
          {
            "speaker": "guide",
            "text": "那張是請水那天的。今天看遷船可以走這邊，口罩戴好，跟前面留點距離就好。",
            "voice": "S083"
          },
          {
            "speaker": "player",
            "text": "好，那我從旁邊繞過去找阿哲哥！",
            "voice": "S084"
          }
        ]
      },
      {
        "id": "side",
        "label": "到旁側看隊伍",
        "x": -4.6,
        "z": 23.15,
        "y": 1.25,
        "range": 3.35,
        "person": "crew",
        "required": true,
        "needs": [
          "guide"
        ],
        "roll": true,
        "lines": [
          {
            "speaker": "crew",
            "text": "予安，站這裡！這一排人少，你不用踮腳啦。",
            "voice": "S085"
          },
          {
            "speaker": "player",
            "text": "謝啦，阿哲哥。隔這麼遠，鑼聲還是好大喔！",
            "voice": "S086"
          },
          {
            "speaker": "crew",
            "text": "哈哈哈，這音量齁，你阿公在家齁，一定都聽得到啦！",
            "voice": "S087"
          }
        ]
      }
    ],
    "exit": "去找榮和師和表妹",
    "countdown": "迎王第 7 天（遷船日）・距離送王還有 1 天"
  },
  {
    "id": "people21",
    "year": 2021,
    "date": "10月30日・傍晚",
    "zone": "street",
    "style": "eve",
    "title": "這次拍到人了",
    "goal": "聽榮和師和表妹說話，選一句要帶回家的話。",
    "spawn": [
      -3.8,
      7,
      0.1,
      0
    ],
    "boat": true,
    "actors": [
      {
        "person": "craft",
        "x": -3.9,
        "z": 13.1
      },
      {
        "person": "crew",
        "x": -1.15,
        "z": 24.8,
        "angle": 1.1,
        "solid": false
      },
      {
        "person": "child",
        "x": 2.1,
        "z": 18.9,
        "angle": 3.12
      },
      {
        "person": "mother",
        "x": 3.35,
        "z": 20.65,
        "angle": 3.05,
        "solid": false
      },
      {
        "person": "kid",
        "x": 2.85,
        "z": 17.35,
        "angle": 3.11,
        "solid": false
      }
    ],
    "targets": [
      {
        "id": "craft21",
        "label": "聽榮和師說話",
        "x": -3.9,
        "z": 13.1,
        "y": 1.25,
        "range": 3.35,
        "person": "craft",
        "required": true,
        "lesson": "craft",
        "lines": [
          {
            "speaker": "player",
            "text": "榮和師，阿公剛剛在電視上找你耶，還叫我問你有沒有吃飯。",
            "voice": "S088"
          },
          {
            "speaker": "craft",
            "text": "有啦有啦，你回去啊，幫我問他膝蓋好點沒？",
            "voice": "S089"
          },
          {
            "speaker": "player",
            "text": "他今年留在家……咦！這艘看起來好熟，是照上次那艘做的嗎？",
            "voice": "S090"
          },
          {
            "speaker": "craft",
            "text": "每一科都要重新做！你看船邊那個年輕的，上次跟我學，今年這一段交給他啦。",
            "voice": "S091"
          }
        ]
      },
      {
        "id": "child21",
        "label": "和表妹聊聊",
        "x": 2.1,
        "z": 18.9,
        "y": 1.25,
        "range": 3.35,
        "person": "child",
        "required": true,
        "lines": [
          {
            "speaker": "child",
            "text": "上次在這裡還得抱我一下耶，記得嗎？你看，我現在自己就看得到。",
            "voice": "S092"
          },
          {
            "speaker": "player",
            "text": "真的耶！等一下等一下，我拍一張給阿公看。他現在一定認不出妳長那麼高了。",
            "voice": "S093"
          },
          {
            "speaker": "child",
            "text": "等一下，我站旁邊，後面那個小弟弟也想看啦。",
            "voice": "S094"
          }
        ],
        "choice": {
          "question": "你想帶哪一句回家？",
          "options": [
            "師傅們又接力做了一艘新船。",
            "表妹長高了，也會讓位給別人看。",
            "每個人隔了遠一點，還是一起來了。"
          ],
          "effect": "note21"
        }
      }
    ],
    "exit": "等到10月31日清晨",
    "countdown": "迎王第 7 天（遷船傍晚）・距離送王還有 1 天"
  },
  {
    "id": "sea21",
    "year": 2021,
    "date": "10月31日・清晨",
    "zone": "sea",
    "style": "night",
    "title": "把看到的帶回去",
    "goal": "站在一般觀賞區送王，記一段給阿公的訊息。",
    "spawn": [
      0.45,
      0.6,
      0.04,
      0
    ],
    "actors": [
      {
        "person": "guide",
        "x": 2.1,
        "z": 11.52
      },
      {
        "person": "crew",
        "x": -4.9,
        "z": 11.3
      }
    ],
    "targets": [
      {
        "id": "send21",
        "label": "依引導等候送王",
        "x": 2.1,
        "z": 11.52,
        "y": 1.25,
        "range": 3.35,
        "person": "guide",
        "required": true,
        "ritual": true,
        "lesson": "farewell",
        "lines": [
          {
            "speaker": "player",
            "text": "淑琴姐，今年的分流只能站到這邊嗎？上次阿公帶我站得更前面耶。",
            "voice": "S096"
          },
          {
            "speaker": "guide",
            "text": "今年規定要拉開距離比較安全啦！防疫優先！而且這裡看王船就很清楚了。你看，船頭的帆已經掛起來了。",
            "voice": "S097"
          },
          {
            "speaker": "thought",
            "text": "上次阿公提醒我才聽見海。今天才站好，我就先聽到了。",
            "voice": "S098"
          }
        ]
      }
    ],
    "end": [
      {
        "speaker": "player",
        "text": "喂，阿公，我到了。聽得見海的聲音嗎？",
        "device": "call",
        "contact": "阿公",
        "voice": "S099"
      },
      {
        "speaker": "grandpa",
        "text": "有啊。你那邊天亮了沒？我剛把客廳的燈關了。",
        "device": "call",
        "contact": "阿公",
        "voice": "S100"
      },
      {
        "speaker": "player",
        "text": "天剛亮了！榮和師有吃飯啦，他還問起你的腳。",
        "device": "call",
        "contact": "阿公",
        "voice": "S101"
      },
      {
        "speaker": "grandpa",
        "text": "那等你回來慢慢跟我講。先掛電話，走路別玩手機。",
        "device": "call",
        "contact": "阿公",
        "voice": "S102"
      },
      {
        "speaker": "action",
        "text": "（我把手機收進口袋。姑姑在巷口朝我揮手。）"
      }
    ],
    "exit": "拿出手機，打給阿公",
    "countdown": "迎王第 8 天（送王清晨）・恭送王駕回天庭"
  },
  {
    "id": "back21",
    "year": 2021,
    "date": "10月31日・早晨",
    "zone": "house",
    "style": "house",
    "title": "你也要在裡面",
    "goal": "回到餐桌，告訴阿公你在海邊看見什麼。",
    "spawn": [
      -3.2,
      1.11,
      0.2,
      0
    ],
    "actors": [
      {
        "person": "grandpa",
        "x": -2.67,
        "z": 6.42,
        "seated": true
      },
      {
        "person": "aunt",
        "x": 2.75,
        "z": 5.25,
        "seated": true,
        "angle": -1.5707963267948966
      }
    ],
    "targets": [
      {
        "id": "tell",
        "label": "把話帶回家",
        "x": -2.67,
        "z": 6.42,
        "y": 1.25,
        "range": 3.35,
        "person": "grandpa",
        "required": true,
        "lines": [
          {
            "speaker": "grandpa",
            "text": "你今天第 1 個碰到誰？",
            "voice": "S106"
          },
          {
            "speaker": "player",
            "text": "{{note21}}",
            "voice": "S107"
          },
          {
            "speaker": "grandpa",
            "text": "滑慢一點！這張我還沒看完。",
            "voice": "S108"
          },
          {
            "speaker": "player",
            "text": "慢慢看！我今天坐這裡陪你。",
            "voice": "S109"
          }
        ]
      },
      {
        "id": "print",
        "label": "和姑姑挑一張要洗的照片",
        "x": 2.75,
        "z": 5.25,
        "y": 1.25,
        "range": 3.35,
        "required": true,
        "needs": [
          "tell"
        ],
        "person": "aunt",
        "lines": [
          {
            "speaker": "aunt",
            "text": "我也要看！你們出門前那張呢？傳給我，我去菜市場順便洗 2 張來放。",
            "voice": "S110"
          },
          {
            "speaker": "player",
            "text": "這張喔？可是阿公的眼鏡有反光耶！",
            "voice": "S111"
          },
          {
            "speaker": "grandpa",
            "text": "就這張。你笑得眼睛都瞇起來了，我喜歡！",
            "voice": "S112"
          },
          {
            "speaker": "action",
            "text": "（姑姑把照片存進手機，說要把背面留給阿公寫字。）"
          }
        ]
      }
    ],
    "end": [],
    "exit": "三年後・2024",
    "entry": [
      {
        "speaker": "action",
        "text": "（客廳的燈和電視都關著。窗邊透進晨光，阿公戴上老花眼鏡。）"
      },
      {
        "speaker": "grandpa",
        "text": "來！坐這邊。你說有東西要給我看？",
        "voice": "S105"
      }
    ],
    "countdown": "迎王第 8 天（送王早晨）・祭典圓滿落幕"
  },
  {
    "id": "street24",
    "year": 2024,
    "date": "9月30日・午後",
    "zone": "street",
    "style": "day",
    "title": "回到同一個街口",
    "goal": "和姑姑、表妹碰面，看這一科原定行程。",
    "spawn": [
      -4.6,
      1,
      0.06,
      0
    ],
    "actors": [
      {
        "person": "aunt",
        "x": -4.7,
        "z": 7.1
      },
      {
        "person": "child",
        "x": -2.1,
        "z": 11.5
      }
    ],
    "targets": [
      {
        "id": "meet",
        "label": "見到姑姑與表妹",
        "x": -4.7,
        "z": 7.1,
        "y": 1.25,
        "range": 3.35,
        "person": "aunt",
        "required": true,
        "lines": [
          {
            "speaker": "child",
            "text": "予安！這次終於不用看口罩上的眼睛猜是誰了！",
            "voice": "S123"
          },
          {
            "speaker": "player",
            "text": "表妹？妳都快比我高了！明天還在這嗎？",
            "voice": "S124"
          },
          {
            "speaker": "aunt",
            "text": "你們兩個都先等等！收音機說颱風靠近了，回去看看消息，再說！",
            "voice": "S125"
          }
        ]
      },
      {
        "id": "plan",
        "label": "看原定時程",
        "x": -2.1,
        "z": 11.5,
        "y": 1.25,
        "range": 3.35,
        "person": "child",
        "required": true,
        "needs": [
          "meet"
        ],
        "lines": [
          {
            "speaker": "child",
            "text": "我本來跟弟弟說好！10/1 看中區、10/2 看農區。他連船都畫好了耶...",
            "voice": "S126"
          },
          {
            "speaker": "player",
            "text": "那時程表先留著，真的改時間妳再傳給我，我們再一起帶他去。",
            "voice": "S127"
          }
        ]
      }
    ],
    "exit": "回家留意天氣消息",
    "countdown": "迎王第 3 天（南區遶境）・距離送王還有 5 天"
  },
  {
    "id": "storm24",
    "year": 2024,
    "date": "10月1日・白天",
    "zone": "house",
    "style": "storm",
    "title": "風雨來了",
    "goal": "在屋內把窗邊與紙本收好，再讀颱風造成的行程異動。",
    "spawn": [
      -3.23,
      1,
      0.25,
      0
    ],
    "entry": [
      {
        "speaker": "aunt",
        "text": "予安，窗邊進水了。你幫我把窗關好！我看一下阿公的相冊有沒有濕。",
        "voice": "S128"
      }
    ],
    "actors": [
      {
        "person": "aunt",
        "x": -0.15,
        "z": 8.95,
        "angle": 3.141592653589793,
        "pose": "cook"
      }
    ],
    "targets": [
      {
        "id": "window",
        "label": "扣好窗戶",
        "x": 0.2,
        "z": 9.02,
        "y": 2,
        "range": 4.5,
        "required": true,
        "lines": [
          {
            "speaker": "action",
            "text": "（我把窗戶拉緊並鎖好。雨聲一下子小了許多。）"
          }
        ]
      },
      {
        "id": "paper",
        "label": "把相冊收進乾處",
        "x": -0.48,
        "z": 5.04,
        "y": 1,
        "range": 3.35,
        "required": true,
        "lines": [
          {
            "speaker": "action",
            "text": "（我把相冊移到桌子裡面點，翻開第 1 頁。）"
          },
          {
            "speaker": "thought",
            "text": "這個歪歪的線結還在。阿公那時候還叫我捏緊一點。",
            "voice": "S131"
          }
        ]
      },
      {
        "id": "notice",
        "label": "打開客廳電視看颱風新聞",
        "x": 5.4,
        "z": 2.82,
        "y": 1.45,
        "range": 3.35,
        "person": null,
        "required": true,
        "lesson": "typhoon",
        "lines": [
          {
            "speaker": "電視新聞",
            "text": "受到山陀兒颱風影響，東港迎王原訂十月一日中區、十月二日農區，本次遶境暫停。",
            "device": "tv",
            "voice": "S132"
          },
          {
            "speaker": "player",
            "text": "姑姑，他說停兩天耶，那這樣子禮拜五我還看得到船嗎？",
            "voice": "S133"
          },
          {
            "speaker": "aunt",
            "text": "新聞說還沒，先吃飯。有消息你表妹會傳來，她很期待呢。",
            "voice": "S134"
          }
        ]
      },
      {
        "id": "envelope",
        "label": "把照片放進桌上的信封",
        "x": 0.65,
        "z": 5.12,
        "y": 1.25,
        "range": 3.35,
        "required": true,
        "needs": [
          "window",
          "notice",
          "paper"
        ],
        "lines": [
          {
            "speaker": "action",
            "text": "（第 1 頁還夾著{{keepsake}}。2 張照片在透明袋裡黏住了。）"
          },
          {
            "speaker": "aunt",
            "text": "小心點！從邊角慢慢揭。你阿公以前拿這張給鄰居看，每次都講：",
            "voice": "S136"
          },
          {
            "speaker": "aunt",
            "text": "「你看！這我在臺北讀書的孫子。」",
            "voice": "S137"
          },
          {
            "speaker": "player",
            "text": "真的嗎？他當著我的面只會嫌我相機拿太高。",
            "voice": "S138"
          },
          {
            "speaker": "aunt",
            "text": "你一低下來，不就剛好靠在他旁邊？",
            "voice": "S139"
          },
          {
            "speaker": "thought",
            "text": "原來那張照片，阿公也偷偷喜歡且珍藏著。",
            "voice": "S140"
          }
        ]
      }
    ],
    "exit": "等到10月3日",
    "countdown": "迎王第 4 天（原定中區遶境・颱風停辦）・距離送王還有 4 天"
  },
  {
    "id": "update24",
    "year": 2024,
    "date": "10月3日・白天",
    "zone": "house",
    "style": "house",
    "title": "有些路這一科不走了",
    "goal": "讀最新安排，和姑姑約好遷船日的會合時間。",
    "spawn": [
      -2.95,
      1,
      0.28,
      0
    ],
    "actors": [
      {
        "person": "aunt",
        "x": 2.72,
        "z": 7.1
      }
    ],
    "targets": [
      {
        "id": "update",
        "label": "拿起茶几上的手機，讀表妹的訊息",
        "x": 0.34,
        "z": 2.3,
        "y": 0.62,
        "range": 3.35,
        "person": null,
        "required": true,
        "lesson": "typhoon",
        "lines": [
          {
            "speaker": "表妹",
            "text": "剛看廟裡的更新，因颱風停掉的中區和農區遶境，今年確定不補辦了。明天遷船，10/5 清晨送王！",
            "device": "phone",
            "contact": "表妹"
          },
          {
            "speaker": "player",
            "text": "收到！妳弟的畫有沒有收好？",
            "device": "phone",
            "contact": "表妹"
          },
          {
            "speaker": "表妹",
            "text": "早好了！他今天問了我 3 次，明天到了沒 😅",
            "device": "phone",
            "contact": "表妹"
          },
          {
            "speaker": "player",
            "text": "我想要看他的畫！",
            "device": "phone",
            "contact": "表妹"
          }
        ]
      },
      {
        "id": "planhome",
        "label": "約好明天在哪裡等",
        "x": 2.6,
        "z": 5.85,
        "y": 1.25,
        "range": 3.35,
        "person": "aunt",
        "required": true,
        "needs": [
          "update"
        ],
        "lines": [
          {
            "speaker": "aunt",
            "text": "明天你們帶弟弟去，人多要小心！記得注意時間，約個找得到的地方。",
            "voice": "S145"
          },
          {
            "speaker": "player",
            "text": "好，我現在就傳。回來之前再跟妳說一聲。",
            "voice": "S146"
          }
        ],
        "choice": {
          "question": "選一個會合方式",
          "options": [
            "約在上次見阿哲哥的街角。",
            "先傳訊息，等每個人到了再走。"
          ],
          "effect": "meet24"
        }
      }
    ],
    "exit": "等到10月4日遷船",
    "countdown": "迎王第 6 天（王船法會）・距離送王還有 2 天"
  },
  {
    "id": "march24",
    "year": 2024,
    "date": "10月4日・午後",
    "zone": "temple",
    "style": "after",
    "title": "雨停後的街道",
    "goal": "看遷船重新出發，和姑姑、表妹、表弟走到會合點。",
    "spawn": [
      -5.8,
      9,
      0.09,
      0
    ],
    "boat": true,
    "actors": [
      {
        "person": "mother",
        "x": -7.15,
        "z": 34.8,
        "angle": 0.4,
        "solid": false,
        "pose": "rest"
      },
      {
        "person": "craft",
        "x": -5.6,
        "z": 15.5
      },
      {
        "person": "crew",
        "x": -4.65,
        "z": 24.35
      },
      {
        "person": "child",
        "x": -5.75,
        "z": 32.4
      },
      {
        "person": "kid",
        "x": -6.15,
        "z": 39.2,
        "angle": 1.1,
        "solid": false,
        "pose": "holdArt"
      }
    ],
    "targets": [
      {
        "id": "craft24",
        "label": "再見榮和師",
        "x": -5.6,
        "z": 15.5,
        "y": 1.25,
        "range": 3.35,
        "person": "craft",
        "required": true,
        "lines": [
          {
            "speaker": "craft",
            "text": "哎呀，剛剛遠遠看到拿相機的身影，就知道是你。欸，食飽未啦？",
            "voice": "S148"
          },
          {
            "speaker": "player",
            "text": "吃了。你怎麼也問這一句啊？",
            "voice": "S149"
          },
          {
            "speaker": "craft",
            "text": "你阿公問了我幾十年，現在啊，換我再問你一次啦。",
            "voice": "S150"
          }
        ]
      },
      {
        "id": "route24",
        "label": "和阿哲確認遷船路線",
        "x": -4.65,
        "z": 24.35,
        "y": 1.25,
        "range": 3.35,
        "person": "crew",
        "required": true,
        "needs": [
          "craft24"
        ],
        "roll": true,
        "lesson": "procession",
        "lines": [
          {
            "speaker": "player",
            "text": "阿哲哥，前兩天沒有走的路，今天船會補走嗎？",
            "voice": "S151"
          },
          {
            "speaker": "crew",
            "text": "不會！之前是王駕出巡，今天是遷船。兩種儀式是不一樣的！你等表妹嗎？",
            "voice": "S152"
          },
          {
            "speaker": "player",
            "text": "{{meetReply}}",
            "voice": "S153"
          },
          {
            "speaker": "crew",
            "text": "好，騎樓這邊有位置。繩子過了我再叫你們。",
            "voice": "S154"
          }
        ]
      },
      {
        "id": "gather",
        "label": "等姑姑和表妹他們到齊",
        "x": -5.75,
        "z": 32.4,
        "y": 1.25,
        "range": 3.35,
        "person": "child",
        "required": true,
        "needs": [
          "route24"
        ],
        "lines": [
          {
            "speaker": "child",
            "text": "我弟一路抓著那張畫，紙都捏皺了，剛剛還跑到前面看王船。",
            "voice": "S155"
          },
          {
            "speaker": "player",
            "text": "等他過來，我想要聽他自己畫的是哪一段。",
            "voice": "S156"
          },
          {
            "speaker": "child",
            "text": "你看，他跑過來了，終於願意讓阿母幫他拿。",
            "voice": "S157"
          },
          {
            "speaker": "player",
            "text": "姑姑，難得你也來湊熱鬧耶！",
            "voice": "S158"
          },
          {
            "speaker": "kid",
            "text": "媽媽說今年要陪我來。你看我畫的！紅色那個是船頭！我還有畫眼睛喔！",
            "voice": "S159"
          }
        ]
      }
    ],
    "exit": "等到10月5日清晨",
    "countdown": "迎王第 7 天（遷船日）・距離送王還有 1 天"
  },
  {
    "id": "sea24",
    "year": 2024,
    "date": "10月5日・清晨",
    "zone": "sea",
    "style": "night",
    "title": "這次，換我等你",
    "goal": "等同行者站好，留下一張照片，再一起送王。",
    "spawn": [
      0.28,
      1.3,
      0.01,
      -0.01
    ],
    "actors": [
      {
        "person": "mother",
        "x": -3.9,
        "z": 11.5,
        "angle": 3.141592653589793,
        "solid": false
      },
      {
        "person": "guide",
        "x": 2.6,
        "z": 13.2
      },
      {
        "person": "child",
        "x": -2.5,
        "z": 10.7,
        "angle": 3.141592653589793
      },
      {
        "person": "kid",
        "x": -3.05,
        "z": 11.1,
        "angle": 3.141592653589793
      }
    ],
    "targets": [
      {
        "id": "photo24",
        "label": "和同行者一起拍照",
        "x": -2.5,
        "z": 10.7,
        "y": 1.25,
        "range": 3.35,
        "person": "child",
        "required": true,
        "photo": true,
        "group": true,
        "caption": "這次，我也在合照裡",
        "lines": [
          {
            "speaker": "child",
            "text": "換我幫你們拍嗎？",
            "voice": "S160"
          },
          {
            "speaker": "player",
            "text": "妳也進來啊，設定自拍的倒數就好。弟弟，那個空位幫我留著喔。",
            "voice": "S161"
          },
          {
            "speaker": "action",
            "text": "（我架好相機，按下倒數，跑回表妹旁邊站好。）"
          }
        ],
        "choice": {
          "question": "你想在哪裡拍？",
          "options": [
            "站在原地，把大家一起拍進去。",
            "往旁邊退一步，留些空間給後面的人。"
          ],
          "effect": "pose24"
        }
      },
      {
        "id": "send24",
        "label": "一起恭送王駕",
        "x": 2.6,
        "z": 13.2,
        "y": 1.25,
        "range": 3.35,
        "person": "guide",
        "required": true,
        "needs": [
          "photo24"
        ],
        "ritual": true,
        "lesson": "farewell",
        "lines": [
          {
            "speaker": "player",
            "text": "姑姑說她先回去，叫我們別玩太晚！",
            "voice": "S164"
          },
          {
            "speaker": "kid",
            "text": "船走了，明天還會回來嗎？",
            "voice": "S165"
          },
          {
            "speaker": "child",
            "text": "這艘是要送千歲爺回去的。下次迎王，會再有一艘新的船。",
            "voice": "S166"
          },
          {
            "speaker": "player",
            "text": "再等三年喔！下一次你就比今天的姊姊還要再高了。",
            "voice": "S167"
          },
          {
            "speaker": "kid",
            "text": "好耶！那下次換我幫你們拍！",
            "voice": "S168"
          }
        ]
      }
    ],
    "end": [
      {
        "speaker": "action",
        "text": "（弟弟拉住表妹的手。我們一起看著海面，等最後一點火光暗下去。）"
      },
      {
        "speaker": "player",
        "text": "喂，姑姑，剛送完王船，我很快就到家了！",
        "device": "call",
        "contact": "姑姑",
        "voice": "S170"
      },
      {
        "speaker": "aunt",
        "text": "好！飯湯剛熱好。你們路上慢慢走。",
        "device": "call",
        "contact": "姑姑",
        "voice": "S171"
      }
    ],
    "exit": "回家翻開相冊",
    "countdown": "迎王第 8 天（送王清晨）・恭送王駕回天庭"
  },
  {
    "id": "home24",
    "year": 2024,
    "date": "10月5日・稍後",
    "zone": "house",
    "style": "house",
    "title": "留一碗飯湯",
    "goal": "到餐桌坐下，翻開相冊的最後 1 頁。",
    "spawn": [
      -3.3,
      1.05,
      0.28,
      0
    ],
    "actors": [
      {
        "person": "aunt",
        "x": 2.68,
        "z": 5.42,
        "seated": true,
        "angle": -1.5707963267948966
      }
    ],
    "targets": [
      {
        "id": "bowl",
        "label": "在桌邊坐下",
        "x": -1.55,
        "z": 4.5,
        "y": 1.03,
        "range": 3.35,
        "required": true,
        "lines": [
          {
            "speaker": "aunt",
            "text": "先吃，芋頭我也有幫你留！",
            "voice": "S172"
          },
          {
            "speaker": "player",
            "text": "這次都拍到了，姑姑你看看！",
            "voice": "S173"
          },
          {
            "speaker": "aunt",
            "text": "太好了！對了，你先把碗放下，我拿個東西給你。",
            "voice": "S174"
          },
          {
            "speaker": "action",
            "text": "（姑姑把信封推過來。我抽出那年和阿公坐在一起的照片。）"
          }
        ]
      },
      {
        "id": "backpage",
        "label": "翻到照片背面",
        "x": 0.65,
        "z": 5.12,
        "y": 1.25,
        "range": 3.35,
        "required": true,
        "needs": [
          "bowl"
        ],
        "lines": [
          {
            "speaker": "action",
            "text": "（我把照片翻到背面。日期旁邊有一行鉛筆字，最後一筆壓得很深。）"
          },
          {
            "speaker": "thought",
            "text": "是阿公的字。「坐我旁邊的，是專程回來陪我的予安。」",
            "voice": "S177"
          },
          {
            "speaker": "player",
            "text": "他那天都沒有跟我講……",
            "voice": "S178"
          },
          {
            "speaker": "aunt",
            "text": "你阿公哪講得出口！鄰居來泡茶，倒是每個人都拿給他看。",
            "voice": "S179"
          },
          {
            "speaker": "action",
            "text": "（我把今年的合照放進對面那一頁。姑姑把碗遞給我，這次換我幫她添湯。）"
          }
        ]
      }
    ],
    "exit": "寫下回程的最後一頁",
    "countdown": "迎王第 8 天（送王之後）・祭典圓滿落幕"
  }
];
const fragmentTrail=[
  ['street18','book','王船載著誰','阿公說，王船是送千歲爺回程的船。我第 1 次來東港看迎王，連這個都得問他。'],
  ['street18','hello','到海邊迎王','表妹跟姑姑去海邊請水，迎接代天巡狩的千歲爺。大家說的「迎王」，原來是迎祂們來巡境、求平安。'],
  ['craft18','explain','木板彎出來的船身','船頭和船尾翹起來，船身是木板一塊塊合起來的。榮和師帶我看了接縫，我才看懂它怎麼彎成船的形狀。'],
  ['walk18','watch','走在街上的船','遷船時，王船會沿街遶行。阿哲哥指給我看七角頭的轎班，各自照顧神轎和船具。'],
  ['home18','promise','三年一科的約定','東港依丑、辰、未、戌年的科期迎王，每隔三年一科。我跟阿公約好，2018 拍不好的那張，2021 再來。'],
  ['sea18','send','船上的行李','送王之前要添載。到了海邊才看懂，船上的食物和用品，是大家替千歲爺準備的行李。'],
  ['flow21','guide','隔著口罩看船','2021 這一科，請水和遷船各有當天的防疫安排。淑琴姐帶我找到一般觀眾可以站的位置。'],
  ['people21','craft21','每一科的新船','每一科重新造船。榮和師上次教的年輕人，這次已經能接手做一段船身了。'],
  ['storm24','notice','颱風裡的 2 天','山陀兒來的那一科，我和姑姑守著電視，聽見中區、農區 2 天的遶境停止。'],
  ['march24','route24','王駕出巡與遷船','阿哲哥說，停的是前 2 天王駕出巡的行程。10 月 4 日，換王船沿街走，大家又回到騎樓下等。'],
  ['sea24','send24','送王的清晨','海邊焚化王船，是恭送千歲爺回天庭。這次輪到表妹，跟表弟說船要去哪裡。'],
  ['home24','backpage','船邊的我們','相冊的左頁坐著我和阿公，右頁站著今年一起來的 4 個人。6 年前想拍清楚的船，原來一直有人陪我看。']
];
const puzzlePrints=[
  ['./assets/art/memory.webp','一起看船的人','一起看船的人','Together at Dawn'],
  ['./assets/art/procession.webp','王船走過街口','王船走过街口','The Boat Comes Down Our Street'],
  ['./assets/art/workshop.webp','一筆一畫的王船','一笔一画的王船','Painting the King Boat']
];
function drawPrint(previous){
  const pool=puzzlePrints.map((_,i)=>i).filter(i=>i!==previous);
  return pool[Math.floor(Math.random()*pool.length)];
}
function recoverFragments(record){
  const ids=fragmentTrail.map(f=>f[1]);
  const earned=new Set(Array.isArray(record.fragments)?record.fragments:[]);
  for(const [scene,task] of fragmentTrail)if(record.done?.[scene]?.includes(task))earned.add(task);
  // A legacy end save may predate collection. Restore the board without changing quest flags.
  if(['epilogue','closing','credits','finished'].includes(record.segment))ids.forEach(id=>earned.add(id));
  record.fragments=ids.filter(id=>earned.has(id));
  record.fitted=record.fragments.filter(id=>Array.isArray(record.fitted)&&record.fitted.includes(id));
  if(!Number.isInteger(record.printIndex)||!puzzlePrints[record.printIndex]){
    record.printIndex=record.fitted.length===ids.length?0:drawPrint();
  }
  return record;
}
let boardNumber=0;
function fragmentBoard(parent,proceed){
  const finale=typeof proceed==='function',total=fragmentTrail.length,tx=hintCopy;
  const earned=new Set(game.fragments),fitted=new Set(game.fitted);
  const prefix='tide-'+(++boardNumber)+'-';
  const section=el('section',undefined,'tide-puzzle');
  const top=el('div',undefined,'tide-top'),caption=el('h2',tx('王船的拼圖','王船的拼图','The King Boat Puzzle'));
  const counter=el('span','','tide-count'),line=el('p','','tide-guide'),track=el('div',undefined,'tide-track');
  counter.setAttribute('aria-live','polite');line.setAttribute('role','status');
  const label=el('div',undefined,'tide-label');
  label.append(el('small',tx('東港手記　／　回程相冊','东港手记　／　回程相册','DONGGANG   /   ALBUM')),caption);
  top.append(label,counter);section.append(top,track);
  const frame=el('div',undefined,'tide-frame');
  const whole=el('img',undefined,'tide-print');whole.alt='';whole.draggable=false;
  const board=sElem('svg',{viewBox:'0 0 400 255',role:'group','aria-label':caption.textContent,class:'tide-board'});
  const defs=sElem('defs',{}),paper=sElem('image',{id:prefix+'source',width:400,height:255,preserveAspectRatio:'xMidYMid slice'});
  defs.append(paper);board.append(defs);
  const pieces=[],footer=el('div',undefined,'tide-footer');
  const action=btn('',automatic,'primary tide-action');
  footer.append(line,action);frame.append(board,whole);section.append(frame,footer);
  parent.append(section);
  let ready=false,busy=false,celebrating=false,failed=false;
  const live=()=>section.isConnected;
  const artTitle=()=>tx(...puzzlePrints[game.printIndex].slice(1));
  HarborFoley.warm('tile','victory');
  const titleDone=()=>finale?tx('旅程通關','旅程通关','Journey complete'):tx('拼圖完成','拼图完成','Puzzle complete');
  const nextLabel=tx('下一頁・留一句話','下一页・留一句话','Next · Leave a note');
  const nextMissing=()=>pieces.find(a=>a.has&&!fitted.has(a.id));
  function source(){
    const asset=puzzlePrints[game.printIndex][0];
    const src=localAsset(asset);
    paper.setAttribute('href',src);
    paper.setAttributeNS('http://www.w3.org/1999/xlink','xlink:href',src);
    whole.src=src;
  }
  function refresh(){
    const n=fitted.size,full=n===total;
    counter.textContent=n+' / '+total;
    track.style.setProperty('--amount',(n/total*100)+'%');
    action.hidden=false;action.disabled=busy||celebrating||!ready;
    if(failed){
      line.textContent=tx('圖畫載入失敗，拼圖進度會保留。','图画加载失败，拼图进度会保留。','The picture could not load. Your progress is kept.');
      action.textContent=tx('重新載入圖畫','重新加载图画','Retry picture');action.disabled=false;return;
    }
    if(full&&ready){
      section.classList.toggle('tide-complete',!celebrating);
      caption.textContent=titleDone();
      whole.alt=artTitle();
      line.textContent=tx('〈'+artTitle()+'〉','〈'+artTitle()+'〉',artTitle());
      action.hidden=!finale;action.textContent=nextLabel;return;
    }
    action.hidden=!nextMissing();
    action.textContent=busy?tx('正在拼合…','正在拼合…','Assembling…'):tx('自動拼好剩下的碎片','自动拼好剩下的碎片','Fit remaining pieces');
    line.textContent=!ready?tx('正在翻開手記…','正在翻开手记…','Opening the album…'):
      busy?tx('看，王船慢慢出現了。','看，王船慢慢出现了。','Watch the boat take shape.'):
      nextMissing()?tx('點一下「＋」，就能看見那一片的圖。','点一下「＋」，就能看见那一片的图。','Tap any + to reveal that piece.'):
      tx('跟著故事收集碎片，再回來拼圖。','跟着故事收集碎片，再回来拼图。','Collect more pieces as the story unfolds.');
    for(const a of pieces)a.group.classList.toggle('tide-suggest',!busy&&a===nextMissing());
  }
  function celebrate(){
    if(celebrating)return;
    busy=false;celebrating=true;section.classList.add('tide-joining');refresh();
    if(finale){game.puzzleCleared=true;save()}
    if(finale)HarborFoley.play('victory');
    else HarborFoley.play('choice');
    setTimeout(()=>{
      if(!live())return;
      celebrating=false;section.classList.remove('tide-joining');refresh();
      if(finale&&section.contains(document.activeElement))action.focus({preventScroll:true});
    },settings.reduced?70:1550);
  }
  function install(a,fromKey=false){
    if(!ready||!live()||!a?.has||fitted.has(a.id))return;
    fitted.add(a.id);game.fitted=[...fitted];save();
    a.group.classList.add('tide-fitted','tide-enter');
    a.hit.setAttribute('aria-disabled','true');a.hit.setAttribute('tabindex','-1');
    a.hit.setAttribute('aria-label',a.title+tx('，已拼好','，已拼好',', fitted'));
    if(fitted.size===total){celebrate();return;}
    HarborFoley.play('tile',2**([-5,-2,0,2,4,7][(fitted.size-1)%6]/12),busy?.61:.94);
    refresh();
    if(fromKey)nextMissing()?.hit.focus({preventScroll:true});
  }
  function automatic(){
    if(busy||celebrating||!live())return;
    if(failed){failed=false;refresh();source();return;}
    if(!ready)return;
    if(fitted.size===total){proceed?.();return;}
    busy=true;refresh();
    function step(){
      if(!live())return;
      const a=nextMissing();if(!a){busy=false;refresh();return;}
      install(a);
      if(!celebrating)setTimeout(step,settings.reduced?0:135);
    }
    step();
  }
  fragmentTrail.forEach(([,id,title],i)=>{
    const x=i%4*100,y=Math.floor(i/4)*85,has=earned.has(id),placed=fitted.has(id);
    const shape={d:pieceShape(i),transform:'translate('+x+' '+y+')'};
    const group=sElem('g',{class:'tide-piece'+(has?'':' tide-locked')+(placed?' tide-fitted':'')});
    const clip=sElem('clipPath',{id:prefix+i,clipPathUnits:'userSpaceOnUse'});
    clip.append(sElem('path',shape));defs.append(clip);
    const tile=sElem('g',{'clip-path':'url(#'+prefix+i+')',class:'tide-tile'});
    const use=sElem('use',{href:'#'+prefix+'source'});
    use.setAttributeNS('http://www.w3.org/1999/xlink','xlink:href','#'+prefix+'source');
    tile.append(use);
    const hit=sElem('path',{...shape,class:'tide-hit',role:'button',tabindex:has&&!placed?'0':'-1',
      'aria-label':has?HarborText.text(title)+(placed?tx('，已拼好','，已拼好',', fitted'):tx('，點一下拼上','，点一下拼上',', tap to fit')):tx('尚未取得','尚未取得','Locked'),
      'aria-disabled':String(!has||placed)});
    const symbol=sElem('g',{'aria-hidden':'true',class:'tide-symbol',transform:'translate('+(x+50)+' '+(y+42.5)+')'});
    if(has)symbol.append(sElem('circle',{r:14}),sElem('path',{d:'M-6 0H6 M0 -6V6'}));
    else symbol.append(sElem('path',{d:'M-4 0L0 4L4 0L0 -4Z'}));
    group.append(tile,hit,symbol);
    group.style.setProperty('--dx',(x-150)*.105+'px');
    group.style.setProperty('--dy',(y-85)*.135+'px');
    group.style.setProperty('--delay',((i%4+Math.floor(i/4))*47)+'ms');
    group.style.setProperty('--angle',i%2?'2deg':'-2deg');
    group.style.transformOrigin=(x+50)+'px '+(y+42.5)+'px';
    const a={group,hit,id,has,title:HarborText.text(title)};pieces.push(a);
    hit.addEventListener('click',()=>{if(!busy)install(a)});
    hit.addEventListener('keydown',e=>{if(!busy&&!e.repeat&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopPropagation();install(a,true)}});
    board.append(group);
  });
  if(!finale){
    for(const [,id,title,note] of fragmentTrail)if(earned.has(id)){
      const row=el('details',undefined,'fragment-note');row.append(el('summary',title),el('p',note));parent.append(row);
    }
  }
  whole.onload=()=>{
    if(!live())return;ready=true;failed=false;
    if(fitted.size===total&&finale&&!game.puzzleCleared)celebrate();else refresh();
  };
  whole.onerror=()=>{
    if(!live())return;
    if(game.printIndex!==0){game.printIndex=0;save();source();return;}
    failed=true;refresh();
    if(finale&&!footer.querySelector('.tide-skip')){
      const skip=btn(nextLabel,proceed,'small tide-skip');footer.append(skip);
      whole.addEventListener('load',()=>skip.remove(),{once:true});
    }
  };
  refresh();source();
}
function pieceShape(i){
  // Shared edges use opposite normals, so adjacent tabs and sockets meet exactly.
  const col=i%4,row=Math.floor(i/4);
  let d='M0 0';
  function edge(dx,dy,tab){
    if(!tab){d+=' l'+dx+' '+dy;return;}
    const len=Math.hypot(dx,dy),point=(f,h)=>[(dx*f-dy/len*h*tab).toFixed(2),(dy*f+dx/len*h*tab).toFixed(2)].join(' ');
    d+=' l'+point(.39,0)+' c'+point(.08,0)+' '+point(-.05,14)+' '+point(.11,14)+' c'+point(.16,0)+' '+point(.03,-14)+' '+point(.11,-14)+' l'+point(.39,0);
  }
  const sign=(a,b)=>(a+b)%2?1:-1;
  edge(100,0,row?-sign(col,row-1):0);edge(0,85,col<3?sign(col,row):0);
  edge(-100,0,row<2?sign(col,row):0);edge(0,-85,col?-sign(col-1,row):0);
  return d+' Z';
}

// The three chapter introductions are presented before their playable scenes.



const farewellNotes=['我以前想把王船拍清楚。現在，我想把等我回家的人記清楚。','三年後，希望還能和大家一起來。','有些人不再同行，教過我的事還在。'];
const coreCaptions={2018:'阿公的手，和街上的王船',2021:'在家裡等我的阿公',2024:'這次，我也在合照裡'};

let navigation=null;
let navigationStamp=0;

function walkLine(a,b) {
  const length=Math.hypot(a.x-b.x,a.z-b.z);
  const count=Math.max(1,Math.ceil(length/.26));
  for(let step=1;step<=count;step++){
    const t=step/count;
    if(!canStand(lerp(a.x,b.x,t),lerp(a.z,b.z,t)))return false;
  }
  return true;
}

function findWalkingPath(goal) {
  const start={x:camera.x,z:camera.z};
  if(walkLine(start,goal))return [start,goal];
  const [left,right,near,far]=sceneView.bounds;
  const size=.58;
  const columns=Math.floor((right-left)/size)+1,rows=Math.floor((far-near)/size)+1;
  const index=(x,z)=>z*columns+x;
  const point=id=>({x:left+(id%columns)*size,z:near+Math.floor(id/columns)*size});
  const closest=p=>index(clamp(Math.round((p.x-left)/size),0,columns-1),clamp(Math.round((p.z-near)/size),0,rows-1));
  const approximate=closest(start);
  const gridX=approximate%columns,gridZ=Math.floor(approximate/columns);
  const candidates=[];
  for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){
    const x=gridX+dx,z=gridZ+dz;
    if(x<0||x>=columns||z<0||z>=rows)continue;
    const id=index(x,z),position=point(id);
    if(canStand(position.x,position.z)&&walkLine(start,position))candidates.push(id);
  }
  candidates.sort((a,b)=>Math.hypot(point(a).x-start.x,point(a).z-start.z)-Math.hypot(point(b).x-start.x,point(b).z-start.z));
  const startId=candidates[0],goalId=closest(goal);
  if(startId===undefined)return [start];
  const costs=new Map([[startId,0]]),previous=new Map(),closed=new Set();
  const queue=[{id:startId,score:0}];
  const heuristic=id=>Math.hypot(point(id).x-goal.x,point(id).z-goal.z);
  const offsets=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];
  let end=null;
  for(let iteration=0;queue.length&&iteration<4200;iteration++){
    queue.sort((a,b)=>a.score-b.score);
    const node=queue.shift();
    if(closed.has(node.id))continue;
    closed.add(node.id);
    const position=point(node.id);
    if(node.id===goalId||Math.hypot(position.x-goal.x,position.z-goal.z)<.7&&walkLine(position,goal)){
      end=node.id;break;
    }
    const x=node.id%columns,z=Math.floor(node.id/columns);
    for(const [dx,dz]of offsets){
      const nx=x+dx,nz=z+dz;
      if(nx<0||nx>=columns||nz<0||nz>=rows)continue;
      const next=index(nx,nz);
      if(closed.has(next))continue;
      const destination=point(next);
      if(!walkLine(position,destination))continue;
      const cost=costs.get(node.id)+Math.hypot(dx,dz)*size;
      if(cost>=(costs.get(next)??Infinity))continue;
      costs.set(next,cost);previous.set(next,node.id);
      queue.push({id:next,score:cost+heuristic(next)});
    }
  }
  if(end===null)return [start];
  const path=[goal];
  for(let id=end;id!==undefined;id=previous.get(id))path.unshift(point(id));
  path.unshift(start);
  const simplified=[start];
  for(let cursor=0;cursor<path.length-1;){
    let next=path.length-1;
    while(next>cursor+1&&!walkLine(path[cursor],path[next]))next--;
    simplified.push(path[next]);cursor=next;
  }
  return simplified;
}

function updateNavigation() {
  if(!isPlaying()||sceneView.ritual&&!sceneView.ritual.postview)return;
  const target=nextTask();
  if(!target){navigation=null;return;}
  const moved=!navigation||Math.hypot(camera.x-navigation.origin.x,camera.z-navigation.origin.z)>1.1;
  if(navigation?.target.id!==target.id||navigation.scene!==current.id||moved||performance.now()-navigationStamp>1500){
    const [x,z]=target.isExit?[target.x,target.z]:vantage(target);
    const destination={x,z};
    const path=findWalkingPath(destination);
    navigation={scene:current.id,target,destination,path,origin:{x:camera.x,z:camera.z}};
    navigationStamp=performance.now();
  }
  const distance=Math.hypot(camera.x-navigation.destination.x,camera.z-navigation.destination.z);
  $('wayfinding').style.setProperty('--range',Math.max(5,100-distance*3)+'%');
  $('nav-goal').textContent=target.label;
  const action=isTouch?'點「互動」':'按 E';
  $('nav-distance').textContent=Math.hypot(camera.x-target.x,camera.z-target.z)<=target.range&&openLine(target)?(target.isExit?`${action}繼續`:`靠近後${action}`):`約 ${Math.ceil(distance)} 公尺`;
  drawMinimap();
}

function drawMinimap() {
  const canvas=$('minimap');
  const context=canvas.getContext('2d');
  const w=canvas.width,h=canvas.height;
  context.clearRect(0,0,w,h);context.fillStyle='rgba(36,25,18,0.52)';context.fillRect(0,0,w,h);
  context.strokeStyle='rgba(211,172,120,0.065)';context.lineWidth=1;
  for(let gx=24;gx<w;gx+=24){context.beginPath();context.moveTo(gx,0);context.lineTo(gx,h);context.stroke();}
  for(let gy=24;gy<h;gy+=24){context.beginPath();context.moveTo(0,gy);context.lineTo(w,gy);context.stroke();}
  const [left,right,near,far]=sceneView.bounds;
  const scale=Math.min((w-34)/(right-left),(h-28)/(far-near));
  const centerX=(left+right)/2,centerZ=(near+far)/2;
  const xy=p=>({x:w/2+(p.x-centerX)*scale,y:h/2-(p.z-centerZ)*scale});
  const a=xy({x:left,z:far});
  context.fillStyle=mapGround(current.zone);
  context.fillRect(a.x,a.y,(right-left)*scale,(far-near)*scale);
  context.strokeStyle='rgba(216,179,119,0.42)';context.lineWidth=1.6;
  context.strokeRect(a.x,a.y,(right-left)*scale,(far-near)*scale);
  context.fillStyle='rgba(22,15,10,0.68)';context.strokeStyle='rgba(148,118,86,0.38)';context.lineWidth=1;
  for(const [l,r,n,f]of sceneView.blocks){
    const p=xy({x:l,z:f});
    context.fillRect(p.x,p.y,(r-l)*scale,(f-n)*scale);
    context.strokeRect(p.x,p.y,(r-l)*scale,(f-n)*scale);
  }
  if(navigation?.path.length>1){
    context.strokeStyle='#edc58c';context.lineWidth=2.2;context.setLineDash([4,4]);context.beginPath();
    navigation.path.forEach((point,i)=>{const p=xy(point);if(i)context.lineTo(p.x,p.y);else context.moveTo(p.x,p.y);});
    context.stroke();context.setLineDash([]);
  }
  for(const target of targets().filter(available)){
    const p=xy(target);
    context.fillStyle=target.isExit?'#d86c52':done(target.id)?'#9eb596':'#edc58c';
    context.beginPath();context.arc(p.x,p.y,target.isExit?4.8:3.1,0,PI*2);context.fill();
    context.strokeStyle='rgba(8,7,6,0.75)';context.lineWidth=1.1;context.stroke();
  }
  if(navigation){
    const p=xy(navigation.destination);
    context.strokeStyle='rgba(237,197,140,0.32)';context.lineWidth=4.5;
    context.beginPath();context.arc(p.x,p.y,8,0,PI*2);context.stroke();
    context.strokeStyle='#ffe2a8';context.lineWidth=2.2;
    context.beginPath();context.arc(p.x,p.y,6.2,0,PI*2);context.stroke();
  }
  const player=xy(camera);
  context.save();context.translate(player.x,player.y);context.rotate(camera.yaw);
  const fovGrad=context.createRadialGradient(0,0,2,0,-24,28);
  fovGrad.addColorStop(0,'rgba(242,210,152,0.34)');
  fovGrad.addColorStop(1,'rgba(242,210,152,0)');
  context.fillStyle=fovGrad;
  context.beginPath();context.moveTo(0,0);context.arc(0,0,28,-PI/2-0.46,-PI/2+0.46);context.closePath();context.fill();
  context.fillStyle='#fff6e3';context.strokeStyle='#090807';context.lineWidth=2;
  context.beginPath();context.moveTo(0,-8.5);context.lineTo(5.6,6);context.lineTo(0,2.8);context.lineTo(-5.6,6);context.closePath();context.fill();context.stroke();context.restore();
  context.fillStyle='rgba(10,9,8,0.76)';context.fillRect(w/2-11,2,22,15);
  context.fillStyle='#e8ca96';context.font='700 11px system-ui';context.fillText('前',w/2-5.5,13.5);
}

function floorVisible(point) {
  return walkLine({x:camera.x,z:camera.z},point);
}

function floorRing(context,cam,point,radius,alpha=1) {
  const points=[];
  for(let i=0;i<=36;i++){
    const a=i*PI/18;
    const p=project(point.x+Math.sin(a)*radius,.052,point.z+Math.cos(a)*radius,cam);
    if(!p)return;
    points.push(p);
  }
  context.beginPath();context.moveTo(points[0].x,points[0].y);
  points.slice(1).forEach(p=>context.lineTo(p.x,p.y));
  context.closePath();
  context.fillStyle=`rgba(255,205,105,${(0.24*alpha).toFixed(2)})`;context.fill();
  context.strokeStyle=`rgba(42,26,10,${(0.55*alpha).toFixed(2)})`;context.lineWidth=5.2;context.stroke();
  context.strokeStyle=`rgba(255,233,156,${alpha.toFixed(2)})`;context.lineWidth=2.8;
  context.shadowColor='#ffb84d';context.shadowBlur=14;context.stroke();context.shadowBlur=0;
}

function paintGuidance(view,cam,context) {
  if(mode!=='play'||modal||transitioning||!navigation||navigation.scene!==current?.id||view.ritual&&!view.ritual.postview)return;
  context.save();
  const path=[{x:camera.x,z:camera.z},...navigation.path.slice(1)];
  let offset=(visualTime*.88)%.78;
  for(let i=0;i<path.length-1;i++){
    const a=path[i],b=path[i+1],distance=Math.hypot(b.x-a.x,b.z-a.z);
    for(let step=offset;step<distance;step+=.78){
      const p={x:lerp(a.x,b.x,step/distance),z:lerp(a.z,b.z,step/distance)};
      if(Math.hypot(p.x-cam.x,p.z-cam.z)>.85&&floorVisible(p)){
        const q=project(p.x,.058,p.z,cam);
        if(q&&q.depth<34){
          const r=clamp(drawHeight/q.depth*.030,3.2,13.5);
          // Dark contrast halo + bright luminous golden floor stepping stone
          context.fillStyle='rgba(26,17,8,0.48)';
          context.beginPath();context.ellipse(q.x,q.y,r*1.32,r*.52,0,0,PI*2);context.fill();
          context.fillStyle='#ffda7a';
          context.shadowColor='#ffae38';context.shadowBlur=10;
          context.beginPath();context.ellipse(q.x,q.y,r,r*.38,0,0,PI*2);context.fill();
          context.shadowBlur=0;
          context.fillStyle='#fff9e2';
          context.beginPath();context.ellipse(q.x,q.y,r*.48,r*.18,0,0,PI*2);context.fill();
        }
      }
    }
    offset=(offset-distance%.78+.78)%.78;
  }
  const end=navigation.destination;
  if(floorVisible(end)){
    const pulse=Math.sin(visualTime*3.2)*.07;
    floorRing(context,cam,end,.82+pulse,0.95);
    floorRing(context,cam,end,.52,0.85);
    // Soft vertical golden light pillar so target location is unmistakable
    const top=project(end.x,navigation.target.isExit?1.65:1.15,end.z,cam);
    const floor=project(end.x,.06,end.z,cam);
    if(top&&floor){
      const width=clamp(drawHeight/top.depth*(navigation.target.isExit?.66:.40),6,96);
      const gradient=context.createLinearGradient(0,top.y,0,floor.y);
      gradient.addColorStop(0,'rgba(255,226,148,0)');
      gradient.addColorStop(1,navigation.target.isExit?'rgba(255,216,120,0.34)':'rgba(255,216,120,0.22)');
      context.fillStyle=gradient;context.fillRect(top.x-width/2,top.y,width,floor.y-top.y);
    }
  }
  context.restore();
}
