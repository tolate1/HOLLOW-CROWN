using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using Newtonsoft.Json.Linq;

namespace HollowCrown.Core
{
    // Exact standalone v2 port (world16.js). Never run this older tick on a v17 save.
    public static class WorldEconomy
    {
        public static readonly string[] Goods={"grain","bread","ore","tools"};
        private static readonly (string Id,string Name,string Skill,int Wage)[] Jobs={
            ("farm","Батрак","farming",3),("bake","Пекарь","baking",4),
            ("smith","Подмастерье кузнеца","forge",5),("guard","Помощник стражи","guard",4),("haul","Носильщик","trade",3)
        };
        public sealed class Offer
        {
            public string Id,Name,Skill,Reason;
            public int Wage;
            public JObject ToJson()=>new JObject{["id"]=Id,["name"]=Name,["skill"]=Skill,["wage"]=Wage,["reason"]=Reason};
        }
        private static IEnumerable<JObject> Objects(JToken t)=>WorldSnapshot.Objects(t);
        private static long N(JToken t)=>WorldSnapshot.Number(t);
        private static void Need(bool condition,string message){if(!condition)throw new InvalidOperationException(message);}
        private static void RequireV2(JObject w){Need((int)w["version"]==2,"Only native v2 economy supports this action");WorldSnapshot.Validate(w);}
        public static JObject Generate(string seed)
        {
            var w=WorldGenerator.Generate(seed);w["version"]=2;
            foreach(var s in Objects(w["settlements"]))
            {
                long population=N(s["population"]);s["household"]=population*4;s["hunger"]=0;s["unrest"]=0;s["stocks"]["tools"]=Math.Max(2,population/25);
            }
            var h=w["hero"];var cargo=new JObject();foreach(var g in Goods)cargo[g]=0;h["cargo"]=cargo;h["lastWorked"]=-1;w["events"]=new JArray();
            long money=TotalMoney(w);var ledger=new JObject();
            foreach(var g in Goods)ledger[g]=new JObject{["initial"]=TotalStock(w,g),["produced"]=0,["consumed"]=0};
            w["account"]=new JObject{["money"]=money,["goods"]=ledger};WorldSnapshot.Validate(w);return w;
        }
        internal static long TotalMoney(JObject w)
        {
            long money=N(w["hero"]["gold"]);foreach(var list in new[]{"kingdoms","provinces","settlements","institutions"})foreach(var o in Objects(w[list]))money=checked(money+N(o["treasury"]));
            foreach(var s in Objects(w["settlements"]))money=checked(money+N(s["household"]));return money;
        }
        private static long TotalStock(JObject w,string g)=>checked(N(w["hero"]["cargo"][g])+Objects(w["settlements"]).Sum(s=>N(s["stocks"][g])));
        internal static void ValidateEconomy(JObject w)
        {
            var h=w["hero"];Need(w["events"] is JArray e&&e.Count<=80,"Events");
            Need(h["lastWorked"]?.Type==JTokenType.Integer&&(long)h["lastWorked"]>=-1&&(long)h["lastWorked"]<=N(w["day"]),"Work day");
            foreach(var s in Objects(w["settlements"]))
            {
                Need(N(s["hunger"])<=100&&N(s["unrest"])<=100&&N(s["fertility"])<=100,"Town economy");
                N(s["household"]);foreach(var g in Goods)N(s["stocks"][g]);
            }
            Need(TotalMoney(w)==N(w["account"]["money"]),"Money ledger mismatch");
            foreach(var g in Goods){var a=w["account"]["goods"][g];Need(TotalStock(w,g)==N(a["initial"])+N(a["produced"])-N(a["consumed"]),"Material ledger mismatch: "+g);}
        }
        private static long Demand(JObject s,string g)
        {
            int divisor=g=="grain"?5:g=="bread"?10:g=="ore"?70:100;return Math.Max(1,N(s["population"])/divisor);
        }
        private static long Floor(double n)=>(long)Math.Floor(n);
        private static long Ceil(double n)=>(long)Math.Ceiling(n);
        private static long Clamp(long x,long min,long max)=>Math.Max(min,Math.Min(max,x));
        private static void Change(JObject w,JObject s,string g,long n)
        {
            long value=checked(N(s["stocks"][g])+n);Need(value>=0,"Недостаточно ресурсов");s["stocks"][g]=value;
            string field=n>0?"produced":"consumed";var ledger=w["account"]["goods"][g];ledger[field]=checked(N(ledger[field])+Math.Abs(n));
        }
        private static void Pay(JToken a,string ak,JToken b,string bk,long n)
        {Need(n>=0&&N(a[ak])>=n,"Недостаточно денег");a[ak]=N(a[ak])-n;b[bk]=checked(N(b[bk])+n);}
        private static void Event(JObject w,string message)
        {var e=(JArray)w["events"];e.Add(new JObject{["day"]=w["day"].DeepClone(),["text"]=message});if(e.Count>80)e.RemoveAt(0);}
        private static int Weather(JObject w)
        {
            string s=(string)w["seed"]+":"+N(w["day"]).ToString(CultureInfo.InvariantCulture);uint h=2166136261u;
            unchecked{for(int i=0;i<s.Length;i++){uint cp=s[i];if(char.IsHighSurrogate(s[i])&&i+1<s.Length&&char.IsLowSurrogate(s[i+1]))cp=(uint)char.ConvertToUtf32(s[i],s[++i]);h=(h^cp)*16777619u;}}
            return h%100<13?55:h%100>87?125:100;
        }
        private static void Day(JObject w)
        {
            w["day"]=N(w["day"])+1;var day=N(w["day"]);
            var towns=Objects(w["settlements"]).ToDictionary(s=>(string)s["id"]);
            var provinces=Objects(w["provinces"]).ToDictionary(s=>(string)s["id"]);
            var kingdoms=Objects(w["kingdoms"]).ToDictionary(s=>(string)s["id"]);
            int rain=Weather(w),season=new[]{100,125,105,55}[(int)((day-1)/30%4)];
            foreach(var s in Objects(w["settlements"]))
            {
                bool village=(string)s["type"]=="деревня";
                long harvest=Floor(Demand(s,"grain")*(village?3.5:.38)*N(s["fertility"])/75*rain/100*season/100);
                Change(w,s,"grain",harvest);Change(w,s,"ore",Floor(Demand(s,"ore")*(village?1.4:.3)));
                long baked=Math.Min(N(s["stocks"]["grain"]),Ceil(Demand(s,"bread")*(village?.8:1.55)));
                Change(w,s,"grain",-baked);Change(w,s,"bread",baked);
                long tools=Math.Min(N(s["stocks"]["ore"]),Floor(Demand(s,"tools")*(village?.2:1.1)));
                Change(w,s,"ore",-tools);Change(w,s,"tools",tools);
                Change(w,s,"tools",-Math.Min(N(s["stocks"]["tools"]),Floor(Demand(s,"tools")*.6)));
            }
            foreach(var r in Objects(w["roads"]))
            {
                var a=towns[(string)r["a"]];var b=towns[(string)r["b"]];
                foreach(var g in Goods)
                {
                    var high=WorldSnapshot.Price(a,g)>WorldSnapshot.Price(b,g)?a:b;var low=ReferenceEquals(high,a)?b:a;long unit=WorldSnapshot.Price(low,g);
                    if(WorldSnapshot.Price(high,g)<=unit)continue;
                    long n=Math.Min(Math.Min(Math.Max(0,N(low["stocks"][g])-Demand(low,g)*2),Math.Max(0,Demand(high,g)*3-N(high["stocks"][g]))),Math.Min(Ceil(Demand(high,g)/2.0),N(high["household"])/unit));
                    if(n>0){low["stocks"][g]=N(low["stocks"][g])-n;high["stocks"][g]=N(high["stocks"][g])+n;Pay(high,"household",low,"household",n*unit);}
                }
            }
            foreach(var s in Objects(w["settlements"]))
            {
                long need=Demand(s,"bread"),eat=Math.Min(need,N(s["stocks"]["bread"])),was=N(s["hunger"]);
                Change(w,s,"bread",-eat);s["hunger"]=Clamp(was+(eat<need?Ceil(12.0*(need-eat)/need):-5),0,100);
                s["unrest"]=Clamp(N(s["unrest"])+(N(s["hunger"])>=30?3:-2),0,100);
                if(was<30&&N(s["hunger"])>=30)Event(w,(string)s["name"]+": нехватка продовольствия");
                if(was>=30&&N(s["hunger"])<30)Event(w,(string)s["name"]+": продовольственный кризис ослабевает");
                if(day%7!=0)continue;
                var p=provinces[(string)s["province"]];var k=kingdoms[(string)p["kingdom"]];
                long tax=Math.Min(N(s["household"]),Floor(N(s["population"])*N(k["taxRate"])/100.0/4));
                Pay(s,"household",s,"treasury",tax);long share=tax/4;Pay(s,"treasury",p,"treasury",share);Pay(s,"treasury",k,"treasury",share);
                long stipend=Math.Min(N(s["treasury"]),Math.Max(1,N(s["population"])/25));Pay(s,"treasury",s,"household",stipend);
                if(N(s["hunger"])>=30)
                {
                    long relief=Math.Min(N(k["treasury"]),Math.Max(1,Ceil(N(s["population"])/40.0)));Pay(k,"treasury",s,"household",relief);
                    var church=Objects(w["institutions"]).FirstOrDefault(i=>(string)i["settlement"]==(string)s["id"]&&(string)i["type"]=="church");
                    if(church!=null)Pay(church,"treasury",s,"household",Math.Min(N(church["treasury"]),Ceil(N(s["population"])/50.0)));
                    Event(w,(string)s["name"]+": выделена помощь — "+relief+" монет из королевской казны");
                }
            }
        }
        public static JObject Advance(JObject source,int days=1)
        {
            RequireV2(source);Need(days>=1&&days<=30,"Можно пропустить от 1 до 30 дней");var w=(JObject)source.DeepClone();for(int i=0;i<days;i++)Day(w);WorldSnapshot.Validate(w);return w;
        }
        public static List<Offer> Offers(JObject w)
        {
            RequireV2(w);var s=WorldSnapshot.Local(w);var h=w["hero"];bool village=(string)s["type"]=="деревня";var result=new List<Offer>();
            foreach(var j in Jobs)
            {
                if(j.Id=="farm"&&!village||(j.Id=="bake"||j.Id=="smith")&&village)continue;
                int level=(int?)h["skills"][j.Skill]??0,wage=j.Wage+Math.Min(5,level/5);
                string reason=(long)h["lastWorked"]==N(w["day"])?"Смена уже завершена":N(s["treasury"])<wage?"В казне нет денег":j.Id=="bake"&&N(s["stocks"]["grain"])<3?"Нет зерна":j.Id=="smith"&&N(s["stocks"]["ore"])<2?"Нет руды":j.Id=="smith"&&(string)h["legalStatus"]=="wanted"?"Требуется легальный статус":"";
                result.Add(new Offer{Id=j.Id,Name=j.Name,Skill=j.Skill,Wage=wage,Reason=reason});
            }
            return result;
        }
        public static JObject Work(JObject source,string id)
        {
            var job=Offers(source).FirstOrDefault(j=>j.Id==id);Need(job!=null&&job.Reason=="",job?.Reason??"Работа недоступна");
            var w=(JObject)source.DeepClone();var s=WorldSnapshot.Local(w);var h=w["hero"];Pay(s,"treasury",h,"gold",job.Wage);
            if(id=="farm")Change(w,s,"grain",6);if(id=="bake"){Change(w,s,"grain",-3);Change(w,s,"bread",3);}if(id=="smith"){Change(w,s,"ore",-2);Change(w,s,"tools",1);}
            if(id=="guard")s["unrest"]=Math.Max(0,N(s["unrest"])-2);
            h["skills"][job.Skill]=((long?)h["skills"][job.Skill]??0)+1;h["lastWorked"]=w["day"].DeepClone();Event(w,job.Name+": заработано "+job.Wage+" монет");WorldSnapshot.Validate(w);return w;
        }
        public static List<string> Neighbors(JObject w)
        {
            RequireV2(w);string id=(string)w["hero"]["location"];return Objects(w["roads"]).Where(r=>(string)r["a"]==id||(string)r["b"]==id).Select(r=>(string)r["a"]==id?(string)r["b"]:(string)r["a"]).ToList();
        }
        public static JObject Travel(JObject source,string id)
        {
            Need(Neighbors(source).Contains(id),"Нет прямой дороги");var w=Advance(source);w["hero"]["location"]=id;Event(w,"Прибытие: "+(string)WorldSnapshot.Local(w)["name"]);WorldSnapshot.Validate(w);return w;
        }
    }
}
