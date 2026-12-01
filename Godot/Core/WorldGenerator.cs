using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using Newtonsoft.Json.Linq;

namespace HollowCrown.Core
{
    // Native port of world15.js: independent RNG streams and original draw order.
    public static class WorldGenerator
    {
        private sealed class Stream
        {
            private uint state;
            public Stream(string seed, string key)
            {
                state = 2166136261u;
                var text = "[" + JsQuote(seed) + "," + JsQuote(key) + "]";
                unchecked
                {
                    for (int i = 0; i < text.Length; i++)
                    {
                        uint cp = text[i];
                        if (char.IsHighSurrogate(text[i]) && i + 1 < text.Length && char.IsLowSurrogate(text[i + 1]))
                            cp = (uint)char.ConvertToUtf32(text[i], text[++i]);
                        state = (state ^ cp) * 16777619u;
                    }
                }
            }
            public int Int(int min, int max)
            {
                unchecked
                {
                    state += 0x6D2B79F5u;
                    uint t = state;
                    t = (t ^ (t >> 15)) * (t | 1u);
                    t ^= t + (t ^ (t >> 7)) * (t | 61u);
                    return min + (int)Math.Floor((t ^ (t >> 14)) / 4294967296.0 * (max - min + 1));
                }
            }
            public T Pick<T>(T[] items) => items[Int(0, items.Length - 1)];
        }
        // JSON.stringify escapes controls and isolated surrogates, but retains Unicode code points.
        private static string JsQuote(string value)
        {
            var b = new StringBuilder("\"");
            for (int i = 0; i < value.Length; i++)
            {
                char c = value[i];
                switch (c)
                {
                    case '"': b.Append("\\\""); break;
                    case '\\': b.Append("\\\\"); break;
                    case '\b': b.Append("\\b"); break;
                    case '\f': b.Append("\\f"); break;
                    case '\n': b.Append("\\n"); break;
                    case '\r': b.Append("\\r"); break;
                    case '\t': b.Append("\\t"); break;
                    default:
                        if (char.IsHighSurrogate(c) && i + 1 < value.Length && char.IsLowSurrogate(value[i + 1]))
                            b.Append(c).Append(value[++i]);
                        else if (c < 32 || char.IsSurrogate(c)) b.Append("\\u").Append(((int)c).ToString("x4"));
                        else b.Append(c);
                        break;
                }
            }
            return b.Append('"').ToString();
        }
        private sealed class Origin
        {
            public readonly string Name, Id, Contact;
            public readonly string[] Skills, Items;
            public readonly int Gold;
            public Origin(string name, string id, string[] skills, string[] items, int gold, string contact)
            { Name=name; Id=id; Skills=skills; Items=items; Gold=gold; Contact=contact; }
        }
        private static readonly Origin[] Origins = {
            new Origin("Сын кузнеца","smith",new[]{"forge","craft"},new[]{"молот"},12,"мастер"),
            new Origin("Сирота","orphan",new[]{"survival"},Array.Empty<string>(),2,"знакомый"),
            new Origin("Беглый заключённый","fugitive",new[]{"stealth"},Array.Empty<string>(),1,"бывший сокамерник"),
            new Origin("Послушник","novice",new[]{"literacy","medicine"},new[]{"молитвенник"},4,"наставник"),
            new Origin("Обедневший дворянин","noble",new[]{"literacy","diplomacy"},new[]{"перстень"},18,"родственник"),
            new Origin("Бывший наёмник","mercenary",new[]{"melee"},new[]{"старый меч"},7,"сослуживец"),
            new Origin("Ученик мага","mage",new[]{"literacy","magic"},new[]{"книга"},5,"наставник"),
            new Origin("Дитя купца","merchant",new[]{"trade","literacy"},new[]{"счётная книга"},24,"родственник"),
            new Origin("Батрак","farmhand",new[]{"farming"},new[]{"мотыга"},3,"наниматель")
        };
        private static readonly string[] First={"Альрик","Марта","Эдмунд","Агнес","Роланд","Эльза","Освин","Матильда","Генрих","Ида","Годвин","Леона"};
        private static readonly string[] Stems={"Вальд","Рив","Эш","Бран","Дорн","Фальк","Мор","Грей","Лин","Ост","Стайн","Бел"};
        private static readonly string[] Suffix={"хольм","бург","форд","вик","марк","дор"};
        private static readonly string[] Laws={"королевский указ","сословный совет","городские вольности"};
        private static string TrimJs(string s)
        {
            bool White(char c) => c=='\uFEFF'||c=='\t'||c=='\n'||c=='\r'||c=='\v'||c=='\f'||c==' '||c=='\u00A0'||c=='\u1680'||(c>='\u2000'&&c<='\u200A')||c=='\u2028'||c=='\u2029'||c=='\u202F'||c=='\u205F'||c=='\u3000';
            int a=0,b=s.Length; while(a<b&&White(s[a]))a++; while(b>a&&White(s[b-1]))b--; return s.Substring(a,b-a);
        }
        public static JObject Generate(string raw)
        {
            if(raw==null)throw new ArgumentNullException(nameof(raw));
            var seed=TrimJs(raw); if(seed.Length<1||seed.Length>80)throw new ArgumentException("Seed must contain 1–80 characters");
            var r=new Stream(seed,"geography");var p=new Stream(seed,"politics");var e=new Stream(seed,"economy");var h=new Stream(seed,"hero");
            var kingdoms=new JArray();var provinces=new JArray();var settlements=new JArray();var people=new JArray();var roads=new JArray();var institutions=new JArray();
            string Name()=>r.Pick(Stems)+r.Pick(Suffix);
            string Person(string id,string title,string scope)
            {
                people.Add(new JObject {["id"]=id,["name"]=p.Pick(First)+" "+p.Pick(Stems),["title"]=title,["scope"]=scope,["ambition"]=p.Int(0,100),["piety"]=p.Int(0,100),["trust"]=p.Int(0,100),["alive"]=true});
                return id;
            }
            void Road(string a,string b)
            {
                if(string.CompareOrdinal(a,b)>0){var temp=a;a=b;b=temp;}
                roads.Add(new JObject{["id"]="road:"+a+":"+b,["a"]=a,["b"]=b});
            }
            int nk=r.Int(2,3);var capitals=new List<string>();
            for(int k=0;k<nk;k++)
            {
                string kid="k"+k;
                var kingdom=new JObject{["id"]=kid,["name"]=Name(),["ruler"]=Person(kid+":ruler","Король",kid),["treasury"]=e.Int(800,2000),["taxRate"]=p.Int(5,20),["law"]=p.Pick(Laws),["capital"]=JValue.CreateNull()};
                kingdoms.Add(kingdom);
                int np=r.Int(2,3);var pc=new List<string>();
                for(int j=0;j<np;j++)
                {
                    string pid=kid+":p"+j;
                    var province=new JObject{["id"]=pid,["kingdom"]=kid,["name"]=Name(),["ruler"]=Person(pid+":ruler",p.Pick(new[]{"Герцог","Граф","Наместник"}),pid),["treasury"]=e.Int(200,600),["capital"]=JValue.CreateNull()};
                    provinces.Add(province);
                    int ns=r.Int(3,4);var local=new List<string>();
                    for(int l=0;l<ns;l++)
                    {
                        string sid=pid+":s"+l,type=l==0?(j==0?"столица":"город"):"деревня";
                        int population=type=="деревня"?e.Int(80,350):e.Int(900,4500);
                        var s=new JObject{["id"]=sid,["province"]=pid,["name"]=Name(),["type"]=type,["x"]=k*100+j*24+r.Int(0,12),["y"]=l*23+r.Int(0,12),["population"]=population,["ruler"]=Person(sid+":ruler",type=="деревня"?"Староста":"Мэр",sid),["treasury"]=e.Int(50,250),["stocks"]=new JObject{["grain"]=population*2,["bread"]=population,["ore"]=e.Int(10,120)},["fertility"]=e.Int(45,95),["plots"]=e.Int(3,12)};
                        settlements.Add(s);local.Add(sid);
                        foreach(string t in type=="деревня"?new[]{"church"}:new[]{"church","guild","market","library"})
                        {
                            string title=t=="church"?"Священник":t=="guild"?"Мастер гильдии":t=="market"?"Смотритель рынка":"Библиотекарь";
                            institutions.Add(new JObject{["id"]=sid+":"+t,["settlement"]=sid,["type"]=t,["leader"]=Person(sid+":"+t+":leader",title,sid),["treasury"]=e.Int(10,100)});
                        }
                        if(l>0)Road(local[0],sid);
                    }
                    province["capital"]=local[0];pc.Add(local[0]);if(j>0)Road(pc[0],pc[j]);
                }
                kingdom["capital"]=pc[0];capitals.Add(pc[0]);if(k>0)Road(capitals[k-1],capitals[k]);
            }
            var birthplace=(JObject)settlements[h.Int(0,settlements.Count-1)];
            var origin=h.Pick(Origins);const string contact="hero:contact";string home=(string)birthplace["id"];
            people.Add(new JObject{["id"]=contact,["name"]=h.Pick(First)+" "+h.Pick(Stems),["title"]=origin.Contact,["scope"]=home,["alive"]=true});
            string heroName=h.Pick(First);var skills=new JObject();foreach(var skill in origin.Skills)skills[skill]=h.Int(1,3);
            var hero=new JObject{["id"]="hero",["name"]=heroName,["origin"]=origin.Name,["originId"]=origin.Id,["birthplace"]=home,["location"]=home,["skills"]=skills,["inventory"]=new JArray(origin.Items),["gold"]=origin.Gold,["contact"]=contact,["legalStatus"]=origin.Id=="fugitive"?"wanted":"free",["alive"]=true};
            return new JObject{["version"]=1,["seed"]=seed,["day"]=0,["kingdoms"]=kingdoms,["provinces"]=provinces,["settlements"]=settlements,["people"]=people,["roads"]=roads,["institutions"]=institutions,["hero"]=hero};
        }
    }
}
