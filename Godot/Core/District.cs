using System;
using System.Collections.Generic;
using System.Linq;
using Newtonsoft.Json.Linq;

namespace HollowCrown.Core
{
    public readonly struct GridPoint : IEquatable<GridPoint>
    {
        public readonly int X,Y;
        public GridPoint(int x,int y){X=x;Y=y;}
        public int Distance(GridPoint p)=>Math.Abs(X-p.X)+Math.Abs(Y-p.Y);
        public bool Equals(GridPoint p)=>X==p.X&&Y==p.Y;
        public override bool Equals(object obj)=>obj is GridPoint p&&Equals(p);
        public override int GetHashCode()=>unchecked(X*397^Y);
    }
    public sealed class Building
    {
        public string Id,Type,Label,Owner;
        public int Stage,Level,X,Y;
        public GridPoint Entrance=>new GridPoint(X+28,Y+52);
    }
    public sealed class District
    {
        public const int Width=320;
        public int Height=>((Buildings.Count+3)/4)*70+24;
        public readonly List<Building> Buildings=new List<Building>();
        private static readonly Dictionary<string,string> Labels=new Dictionary<string,string>{
            {"treasury","Городская казна"},{"hall","Ратуша"},{"elder","Дом старосты"},{"church","Церковь"},{"market","Рынок"},{"guild","Гильдия"},{"library","Библиотека"},{"castle","Королевский замок"},{"mint","Монетный двор"},{"sanitation","Двор уборщиков"},{"court","Суд"},{"academy","Академия"},{"inn","Трактир"},{"credit","Кредитный двор"},{"warehouse","Торговый склад"},{"jail","Тюрьма"},{"plot","Участок"},{"house","Дом"},{"forge","Кузница"},{"bakery","Пекарня"},{"farm","Ферма"}};
        private void Add(string id,string type,string owner,int stage,int level)
        { int i=Buildings.Count;Buildings.Add(new Building{Id=id,Type=type,Label=Labels.TryGetValue(type,out var name)?name:type,Owner=owner,Stage=stage,Level=level,X=12+i%4*78,Y=12+i/4*70}); }
        public static District FromWorld(JObject w,string town)
        {
            WorldSnapshot.Town(w,town);var d=new District();
            foreach(var b in WorldSnapshot.Objects(w["civicBuildings"]).Where(x=>(string)x["settlement"]==town))d.Add((string)b["id"],(string)b["type"],"public",3,(int)b["level"]);
            foreach(var b in WorldSnapshot.Objects(w["plots"]).Where(x=>(string)x["settlement"]==town))d.Add((string)b["id"],(string)b["kind"]??"plot",(string)b["owner"],(int)b["stage"],(int)b["level"]);
            foreach(string t in new[]{"court","academy","inn","credit"})if(WorldSnapshot.Objects(w["institutions"]).Any(x=>(string)x["settlement"]==town&&(string)x["type"]==t))d.Add(town+":"+t,t,"public",3,1);
            var warehouse=WorldSnapshot.Objects(w["logistics"]["warehouses"]).Single(x=>(string)x["settlement"]==town);
            d.Add(town+":warehouse","warehouse","public",3,(int)warehouse["capacity"]/40);d.Add(town+":jail","jail","public",3,1);return d;
        }
        public bool Passable(GridPoint p)=>p.X%2==0&&p.Y%2==0&&p.X>=4&&p.Y>=4&&p.X<=Width-4&&p.Y<=Height-4&&!Buildings.Any(b=>p.X>=b.X-2&&p.X<=b.X+60&&p.Y>=b.Y-2&&p.Y<=b.Y+48);
        public List<GridPoint> Route(GridPoint from,GridPoint to)
        {
            if(!Passable(from)||!Passable(to))return null;
            var previous=new Dictionary<GridPoint,GridPoint>{{from,from}};var q=new Queue<GridPoint>();q.Enqueue(from);
            var directions=new[]{new GridPoint(2,0),new GridPoint(-2,0),new GridPoint(0,2),new GridPoint(0,-2)};
            while(q.Count>0&&!previous.ContainsKey(to)){var p=q.Dequeue();foreach(var delta in directions){var n=new GridPoint(p.X+delta.X,p.Y+delta.Y);if(!Passable(n)||previous.ContainsKey(n))continue;previous[n]=p;q.Enqueue(n);}}
            if(!previous.ContainsKey(to))return null;var result=new List<GridPoint>();for(var p=to;!p.Equals(from);p=previous[p])result.Add(p);result.Reverse();return result;
        }
    }
}
