var FAC={
  eternal:{label:'ETERNAL',stripe:'#c9a84c',card:'card-angel',name:'#e8c96a',tagBg:'rgba(201,168,76,.12)',tagC:'#c9a84c',tagB:'rgba(201,168,76,.3)'},
  heavenly:{label:'HEAVENLY',stripe:'#c9a84c',card:'card-angel',name:'#d4b96a',tagBg:'rgba(201,168,76,.1)',tagC:'#c9a84c',tagB:'rgba(201,168,76,.25)'},
  fallen:{label:'FALLEN',stripe:'#9b7dd4',card:'card-fallen',name:'#b09de0',tagBg:'rgba(120,80,200,.1)',tagC:'#9b7dd4',tagB:'rgba(120,80,200,.3)'},
  adversary:{label:'ADVERSARY',stripe:'#e07a72',card:'card-adversary',name:'#f3c2bc',tagBg:'rgba(224,122,114,.14)',tagC:'#f3c2bc',tagB:'rgba(224,122,114,.45)'},
  human:{label:'HUMAN',stripe:'#e0c57a',card:'card-human',name:'#f4ead8',tagBg:'rgba(224,197,122,.1)',tagC:'#f0e2c4',tagB:'rgba(224,197,122,.4)'},
};
const f=id=>FAC[id]||FAC.human;
var ERAS=[
  {
    "id": "before-words",
    "name": "THE AGE BEFORE WORDS",
    "date": "Undated — before the first morning",
    "color": "#c9a84c",
    "desc": "Before time had edges. Sound had not yet been given shape. Then the Music stopped — and something fragile, fierce, and free was about to begin.",
    "events": [
      {
        "name": "The First Declaration",
        "quote": "“I will make a creature of dust and breath — and set before it the terrifying gift of choice.”",
        "desc": "The Throne spoke and the Host trembled. Ten thousand times ten thousand wings stirred at once."
      },
      {
        "name": "The Six Words of Creation",
        "quote": "“Let there be light.” And light was.",
        "desc": "Raw, white, obedient brilliance that had never been asked to exist before. It tore across the formless dark."
      },
      {
        "name": "The Garden and the Two Trees",
        "quote": "“The forbidden one looks like freedom. The given one looks like obedience.”",
        "desc": "Eden’s rivers prophesying future empires. Two trees at the center."
      },
      {
        "name": "The Fall",
        "quote": "“The sound it made leaving the branch was small, soft, final — like the closing of a door.”",
        "desc": "The serpent uncoiled. The fruit plucked. The juice ran red. The flaming sword began to turn."
      }
    ]
  },
  {
    "id": "age-of-blood",
    "name": "THE AGE OF BLOOD",
    "date": "Undated — east of Eden",
    "color": "#c06040",
    "desc": "Cities of mud-brick rising. Bronze singing. Violence covering the earth as water covers the sea. The daughters of men beautiful. The sons of God looking down — and not looking away.",
    "events": [
      {
        "name": "Cain and Abel",
        "quote": "“The voice of your brother’s blood cries out to Me from the ground.”",
        "desc": "Abel’s offering flared upward in clean flame. Cain’s hung low. Days later Abel lay still."
      },
      {
        "name": "The Mark of Mercy",
        "quote": "“He put His own Name on a murderer — shielding the first killer from the death he earned.”",
        "desc": "God touched Cain’s forehead and burned a single letter of the Name into his skin."
      },
      {
        "name": "The First Chord",
        "quote": "“I gave him beauty. One small gift in a world of thorns. Is that so terrible?”",
        "desc": "Samyaza’s hand moved before his mind caught up. One brush of immortal fingers across Jubal’s in Nod."
      },
      {
        "name": "The Oath at Hermon",
        "quote": "“Tell me I am wrong, brother. Tell me one more time that waiting is mercy.”",
        "desc": "Two hundred gathered beneath a blood-red moon. Samyaza looked east — then cut his palm."
      },
      {
        "name": "The Gifts",
        "quote": "“They would remember the gifts. They would forget the cost. They would call our fallen brothers gods.”",
        "desc": "In the days of Jared they came down, and at first it looked like help. Azazel taught the blade and the ornament. Samyaza taught the plants. Armaros taught how to undo the spells. Then they taught men to ask the stars what only He could answer. SCRIPTURE · Genesis 6:4. TRADITION · 1 Enoch 7–8."
      },
      {
        "name": "The Scribe of Righteousness",
        "quote": "“Enoch walked with God, and he was not, for God took him.”",
        "desc": "The giants Ohyah and Hahyah dreamed of fire, water, and judgment. They sent Mahway for Enoch, the scribe. He wrote their petition and brought back the sentence: it would not be granted. Then he walked with God, and he was not. SCRIPTURE · Genesis 5:24. TRADITION · 1 Enoch 12–15; Book of Giants."
      }
    ]
  },
  {
    "id": "age-of-waters",
    "name": "THE AGE OF WATERS",
    "date": "Undated — the flood",
    "color": "#4a7aaa",
    "desc": "God walked the high places and every step was grief. But in a valley untouched by giants, one man found grace in the eyes of the Lord.",
    "events": [
      {
        "name": "The Building of the Ark",
        "quote": "“Make yourself an ark of gopher wood.” Noah did not argue. He only listened, and began to build.",
        "desc": "One hundred and twenty years of hammering under a sun that had never known rain."
      },
      {
        "name": "God Shuts the Door",
        "quote": "“God shut the door — not Noah. God Himself reached down and closed it.”",
        "desc": "Eight souls. Every kind. Sealed inside mercy. Judgment outside."
      },
      {
        "name": "The Binding of the Watchers",
        "quote": "“You were chief among us once.” “I still am.”",
        "desc": "The sons of the oath fell in the dust, and their spirits fled. Then Michael, Gabriel, Raphael, and Uriel came with chains. Raphael took Azazel apart, to Dudael, and covered his face with darkness. Samyaza knelt as Michael’s chain closed. Then the rain began. TRADITION · 1 Enoch 10. SPECULATION · the book’s order: the binding before the flood."
      },
      {
        "name": "The Loosening",
        "quote": "“Not mercy. Not restoration. Just this: you’ll walk until the Lamb comes.” “Why?” “Because I’m still your brother.”",
        "desc": "Zeruel reached down and touched the chain. It slackened. The first rainbow arched above."
      }
    ]
  },
  {
    "id": "age-of-scattering",
    "name": "THE AGE OF SCATTERING",
    "date": "Undated — post-flood",
    "color": "#7a8a4a",
    "desc": "After the waters, the sons of Noah go out from the ark. A vineyard. A curse. An oath that divides the earth. Then brick for stone on the plain, and the night the tongues break.",
    "events": [
      {
        "name": "Ham’s Gaze",
        "quote": "“Echoes that should have perished now brush the righteous, turning gift to fracture.”",
        "desc": "Noah uncovered in his tent. Shem and Japheth cover him. The curse falls on Canaan, not on Ham."
      },
      {
        "name": "The Table of Nations",
        "quote": "“So be it, so be it.”",
        "desc": "Noah divides the earth by lot among his sons and binds them with an oath. Canaan looks west toward Shem’s land. SCRIPTURE · Genesis 10. TRADITION · Jubilees 8:10–9:15."
      },
      {
        "name": "The Tower of Babel",
        "quote": "“Come, let us build ourselves a city and a tower with its top in the heavens.”",
        "desc": "Brick for stone on the plain. They mean to make a name and not be scattered. Nimrod leads the work. SCRIPTURE · Genesis 11:1–4."
      },
      {
        "name": "The Scattering",
        "quote": "“Come, let us go down and confuse their language.”",
        "desc": "The one tongue breaks. The builders leave off, and the nations go out. In Peleg’s days the earth is divided. SCRIPTURE · Genesis 10:25; 11:5–9. TRADITION · Augustine, City of God 16.5."
      }
    ]
  }
];
