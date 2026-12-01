using System;
using System.Collections.Generic;
using System.Linq;
using System.IO;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

namespace HollowCrown.Core
{
    // Preserve unported JSON fields without rewriting them as incomplete C# DTOs.
    public sealed class WorldSnapshot
    {
        private JObject data;
        public static readonly string[] Goods={"grain","bread","ore","tools","wood","stone"};
        public static readonly string[] Names={"Зерно","Хлеб","Руда","Инструменты","Древесина","Камень"};
        public int Version => (int)data["version"];
        public JObject Copy() => (JObject)data.DeepClone();
        public string Encode() => data.ToString(Formatting.None);
        private WorldSnapshot(JObject source){Validate(source);data=(JObject)source.DeepClone();}
        public static WorldSnapshot Decode(string json)
        {
            using(var reader=new JsonTextReader(new StringReader(json)){DateParseHandling=DateParseHandling.None,MaxDepth=128})
            {
                var w=JObject.Load(reader,new JsonLoadSettings{DuplicatePropertyNameHandling=DuplicatePropertyNameHandling.Error});
                if(reader.Read())throw new InvalidOperationException("Trailing JSON content");return new WorldSnapshot(w);
            }
        }
        public static WorldSnapshot NewSeed(string seed)=>new WorldSnapshot(WorldGenerator.Generate(seed));
        public static WorldSnapshot NewEconomy(string seed)=>new WorldSnapshot(WorldEconomy.Generate(seed));
        public void Advance(int days=1)=>data=WorldEconomy.Advance(data,days);
        public void Work(string id)=>data=WorldEconomy.Work(data,id);
        public void Travel(string id)=>data=WorldEconomy.Travel(data,id);
        public static IEnumerable<JObject> Objects(JToken token)
        { if(!(token is JArray a)||a.Any(x=>!(x is JObject)))throw new InvalidOperationException("Invalid array");return a.Cast<JObject>(); }
        internal static long Number(JToken t)
        { if(t==null||t.Type!=JTokenType.Integer)throw new InvalidOperationException("Invalid integer");long n=(long)t;if(n<0||n>9007199254740991L)throw new InvalidOperationException("Invalid quantity");return n; }
        private static bool Null(JToken t)=>t==null||t.Type==JTokenType.Null;
        private static string Id(JToken t){if(t?.Type!=JTokenType.String||string.IsNullOrEmpty((string)t))throw new InvalidOperationException("Invalid ID");return (string)t;}
        private static void Need(bool condition,string message){if(!condition)throw new InvalidOperationException(message);}
        public static JObject Town(JObject w,string id)=>Objects(w["settlements"]).Single(s=>(string)s["id"]==id);
        public static JObject Local(JObject w)=>Town(w,(string)w["hero"]["location"]);
        public static void Validate(JObject w)
        {
            Need(w!=null,"Missing world");long version=Number(w["version"]);Need(version==1||version==2||version==17,"Only native v1/v2 or legacy v17 supported");
            Id(w["seed"]);Number(w["day"]);
            var ids=new HashSet<string>();
            foreach(var list in new[]{"kingdoms","provinces","settlements","people","roads","institutions"})
                foreach(var o in Objects(w[list]))Need(ids.Add(Id(o["id"])),"Duplicate ID");
            var kingdoms=Objects(w["kingdoms"]).ToDictionary(x=>Id(x["id"]));
            var provinces=Objects(w["provinces"]).ToDictionary(x=>Id(x["id"]));
            var towns=Objects(w["settlements"]).ToDictionary(x=>Id(x["id"]));
            var people=Objects(w["people"]).ToDictionary(x=>Id(x["id"]));
            bool Office(JObject obj,string field,string scope)=>people.TryGetValue(Id(obj[field]),out var p)&&(string)p["scope"]==scope&&(bool?)p["alive"]==true;
            Need(towns.Count>0&&kingdoms.Count>0&&provinces.Count>0,"Empty world");
            foreach(var k in kingdoms.Values){Need(Office(k,"ruler",Id(k["id"]))&&towns.ContainsKey(Id(k["capital"])),"Invalid king");Number(k["treasury"]);Need(Number(k["taxRate"])<=100,"Tax");Need((string)provinces[Id(towns[Id(k["capital"])]["province"])]["kingdom"]==Id(k["id"]),"Capital realm");}
            foreach(var p in provinces.Values){Need(kingdoms.ContainsKey(Id(p["kingdom"]))&&Office(p,"ruler",Id(p["id"]))&&towns.ContainsKey(Id(p["capital"])),"Province");Need((string)towns[Id(p["capital"])]["province"]==Id(p["id"]),"Province capital");Number(p["treasury"]);}
            foreach(var s in towns.Values){Need(provinces.ContainsKey(Id(s["province"]))&&Office(s,"ruler",Id(s["id"])),"Town");Number(s["treasury"]);Need(Number(s["population"])>0,"Population");Number(s["plots"]);foreach(string g in Goods.Take(3))Number(s["stocks"][g]);}
            foreach(var i in Objects(w["institutions"])){Need(towns.ContainsKey(Id(i["settlement"]))&&Office(i,"leader",Id(i["settlement"])),"Institution");Number(i["treasury"]);}
            var graph=towns.Keys.ToDictionary(x=>x,x=>new HashSet<string>());
            foreach(var r in Objects(w["roads"])){string a=Id(r["a"]),b=Id(r["b"]);Need(a!=b&&graph.ContainsKey(a)&&graph.ContainsKey(b)&&graph[a].Add(b)&&graph[b].Add(a),"Road");}
            var visited=new HashSet<string>();var q=new Queue<string>();q.Enqueue(towns.Keys.First());while(q.Count>0){string id=q.Dequeue();if(!visited.Add(id))continue;foreach(var n in graph[id])q.Enqueue(n);}Need(visited.Count==towns.Count,"Disconnected world");
            var h=(JObject)w["hero"];Need((string)h["id"]=="hero"&&!ids.Contains("hero")&&towns.ContainsKey(Id(h["location"]))&&towns.ContainsKey(Id(h["birthplace"]))&&people.ContainsKey(Id(h["contact"])),"Hero");Number(h["gold"]);Need(h["inventory"] is JArray&&h["skills"] is JObject,"Hero inventory");foreach(var s in ((JObject)h["skills"]).Properties())Number(s.Value);
            if(version==1)return;
            if(version==2){WorldEconomy.ValidateEconomy(w);return;}
            // Financial/resource invariants include warehouses, transit goods and currency issuance.
            long money=Number(h["gold"]);foreach(string list in new[]{"kingdoms","provinces","settlements","institutions"})foreach(var o in Objects(w[list]))money=checked(money+Number(o["treasury"]));
            foreach(var s in towns.Values)money=checked(money+Number(s["household"]));
            Need(money==Number(w["account"]["money"])&&money==Number(w["currency"]["initial"])+Number(w["currency"]["issued"]),"Money ledger mismatch");
            var stores=Objects(w["logistics"]["warehouses"]).Concat(Objects(w["logistics"]["shipments"]).Where(x=>(string)x["status"]=="moving")).ToArray();
            foreach(string g in Goods)
            {
                long stock=Number(h["cargo"][g]);foreach(var s in towns.Values)stock=checked(stock+Number(s["stocks"][g]));foreach(var s in stores)stock=checked(stock+Number(s["cargo"][g]));
                var a=g=="wood"||g=="stone"?w["materialLedger"][g]:w["account"]["goods"][g];
                Need(stock==Number(a["initial"])+Number(a["produced"])-Number(a["consumed"]),"Material ledger mismatch: "+g);
            }
            foreach(var group in Objects(w["households"]).GroupBy(x=>Id(x["settlement"])))
                Need(towns.ContainsKey(group.Key)&&group.Sum(x=>Number(x["gold"]))<=Number(towns[group.Key]["household"]),"Family balance");
            var scene=h["scene"];Need((string)scene["settlement"]==(string)h["location"],"Scene location");
            var district=District.FromWorld(w,(string)h["location"]);
            Need(district.Passable(new GridPoint((int)scene["x"],(int)scene["y"])),"Blocked position");
        }
        public static int Price(JObject town,string good)
        {
            int i=Array.IndexOf(Goods,good);Need(i>=0,"Unknown good");
            int[] basis={2,3,5,9,3,4};int[] divisor={5,10,70,100,20,20};
            long demand=Math.Max(i<4?1:2,Number(town["population"])/divisor[i]);
            double price=Math.Ceiling(basis[i]*(demand*(i<4?5:3)+1.0)/(Number(town["stocks"][good])+demand+1.0));
            return (int)Math.Max(1,Math.Min(basis[i]*5,price));
        }
        private void ActionAllowed()
        {
            if(Version==2)return;
            Need(Version==17,"Seed preview is read only; import a v17 world");
            var h=data["hero"];
            Need((bool?)h["alive"]==true&&Null(h["adventure"]["encounter"])&&Null(h["shift"])&&Null(data["justice"]["custody"]),"Unavailable during battle, shift, custody or after death");
        }
        public void Trade(string good,int quantity,bool buy)
        {
            ActionAllowed();Need(quantity>=1&&quantity<=20&&(Version==2?WorldEconomy.Goods:Goods).Contains(good),"Invalid trade");
            var n=Copy();var h=(JObject)n["hero"];var s=Local(n);
            int unit=Price(s,good);if(!buy)unit=Math.Max(1,(int)Math.Floor(unit*.65));long cost=(long)unit*quantity;
            var stocks=(JObject)s["stocks"];var cargo=(JObject)h["cargo"];
            if(buy)
            {
                Need(Number(stocks[good])>=quantity&&Number(h["gold"])>=cost,"Недостаточно товара или денег");
                stocks[good]=Number(stocks[good])-quantity;cargo[good]=Number(cargo[good])+quantity;h["gold"]=Number(h["gold"])-cost;s["household"]=Number(s["household"])+cost;
            }
            else
            {
                Need(Number(cargo[good])>=quantity&&Number(s["household"])>=cost,"Недостаточно товара или денег");
                stocks[good]=Number(stocks[good])+quantity;cargo[good]=Number(cargo[good])-quantity;h["gold"]=Number(h["gold"])+cost;s["household"]=Number(s["household"])-cost;
            }
            int i=Array.IndexOf(Goods,good);var events=(JArray)n["events"];
            events.Add(new JObject{["day"]=n["day"].DeepClone(),["text"]=(buy?"Куплено: ":"Продано: ")+Names[i]+" × "+quantity+(i<4?" / "+cost+" монет":"")});
            if(events.Count>80)events.RemoveAt(0);
            Validate(n);data=n;
        }
        public bool Step(GridPoint p)
        {
            if(Version!=17)return false;
            var h=data["hero"];if((bool?)h["alive"]!=true||!Null(h["room"])||!Null(h["adventure"]["encounter"])||!Null(data["justice"]["custody"]))return false;
            var old=new GridPoint((int)h["scene"]["x"],(int)h["scene"]["y"]);if(old.Distance(p)!=2||!District.FromWorld(data,(string)h["location"]).Passable(p))return false;
            h["scene"]["x"]=p.X;h["scene"]["y"]=p.Y;return true;
        }
    }
}
