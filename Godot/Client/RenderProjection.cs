using System;
using System.Collections.Generic;
using System.Linq;
using Newtonsoft.Json.Linq;

namespace HollowCrown.Client
{
    // Values crossing the renderer boundary contain no mutable JSON and no engine objects.
    public readonly record struct RenderPoint(float X,float Y);
    public sealed record MapTown(string Id,string Name,string Type,RenderPoint Position);
    public sealed record MapRoad(string A,string B);
    public sealed record MapFrame(string HeroLocation,IReadOnlyList<MapTown> Towns,IReadOnlyList<MapRoad> Roads);
    public sealed record BuildingFrame(RenderPoint Position,float Width,float Height,int? Stage,string Type,string Label,string Id="");
    public sealed record DistrictRoad(RenderPoint Position,float Width,float Height,string Kind);
    public sealed record ResidentFrame(RenderPoint Position,string Job,string Id,string Activity="street",string Site="",string Name="");
    public sealed record RoomFixture(RenderPoint Position,float Width,float Height,string Kind);
    public sealed record RoomWall(RenderPoint Position,float Width,float Height);
    public sealed record StationFrame(RenderPoint Approach,string Label,RenderPoint Position=default,float Width=0,float Height=0,string Kind="",string Id="");
    public sealed record DistrictFrame(float Width,float Height,bool Indoor,RenderPoint Hero,IReadOnlyList<BuildingFrame> Buildings,IReadOnlyList<ResidentFrame> Residents,IReadOnlyList<StationFrame> Stations,int HeroActor=4,IReadOnlyList<DistrictRoad> Roads=null,int Phase=0,string ArtSeed="",string RoomType="",string RoomLabel="",RenderPoint Exit=default,IReadOnlyList<ResidentFrame> RoomOccupants=null,IReadOnlyList<RoomWall> Walls=null,IReadOnlyList<RoomFixture> Fixtures=null);
    public sealed record FighterFrame(RenderPoint Position,int Hp,int Weapon,string Type,int Max,float Wind);
    public sealed record BattleFrame(FighterFrame Hero,FighterFrame Enemy,int Stage,float DodgeTime,float AttackWind,float Cool,float Facing);

    public static class RenderProjection
    {
        public static RenderPoint Point(JToken p)=>new((float)p["x"],(float)p["y"]);
        static IReadOnlyList<T> Freeze<T>(IEnumerable<T> values)=>Array.AsReadOnly(values.ToArray());
        public static MapFrame Map(JObject world)
        {
            var towns=Freeze(world["settlements"].Select(t=>new MapTown((string)t["id"],(string)t["name"],(string)t["type"],Point(t))));
            var roads=Freeze(world["roads"].Select(r=>new MapRoad((string)r["a"],(string)r["b"])));
            return new MapFrame((string)world["hero"]["location"],towns,roads);
        }
        public static DistrictFrame District(JObject world,JObject district,JArray residents)
        {
            var hero=world["hero"];bool indoor=hero["room"] is JObject;
            var buildings=indoor?Array.Empty<BuildingFrame>() as IReadOnlyList<BuildingFrame>:
                Freeze(district["buildings"].Select(b=>new BuildingFrame(Point(b),(float)b["w"],(float)b["h"],(int?)b["stage"],(string)b["type"],(string)b["label"],(string)b["id"]??"")));
            var people=indoor?Array.Empty<ResidentFrame>() as IReadOnlyList<ResidentFrame>:Freeze((residents??new JArray()).Select(r=>new ResidentFrame(Point(r),(string)r["job"]??"unemployed",(string)r["id"]??"",(string)r["location"]??"street",(string)r["site"]??"",(string)r["name"]??"")));
            var stations=indoor?Freeze((district["stations"] as JArray??new JArray()).Select(s=>new StationFrame(Point(s["approach"]),(string)s["label"],s["x"]==null?default:Point(s),(float?)s["w"]??0,(float?)s["h"]??0,(string)s["kind"]??"",(string)s["id"]??""))):Array.Empty<StationFrame>() as IReadOnlyList<StationFrame>;
            var occupants=indoor?Freeze((residents??new JArray()).Where(r=>(string)r["site"]==(string)hero["room"]["building"]&&((string)r["location"] is "work" or "church" or "home")).Select(r=>new ResidentFrame(Point(r),(string)r["job"]??"unemployed",(string)r["id"]??"",(string)r["location"],(string)r["site"],(string)r["name"]??""))):Array.Empty<ResidentFrame>() as IReadOnlyList<ResidentFrame>;
            var walls=indoor?Freeze((district["walls"] as JArray??new JArray()).Select(s=>new RoomWall(Point(s),(float)s["w"],(float)s["h"]))):Array.Empty<RoomWall>() as IReadOnlyList<RoomWall>;
            var fixtures=indoor?Freeze((district["fixtures"] as JArray??new JArray()).Select(s=>new RoomFixture(Point(s),(float)s["w"],(float)s["h"],(string)s["kind"]))):Array.Empty<RoomFixture>() as IReadOnlyList<RoomFixture>;
            var weapon=(string)hero["gear"]?["equipped"]?["weapon"];
            var item=(hero["gear"]?["items"] as JArray)?.FirstOrDefault(i=>(string)i["id"]==weapon);
            int actor=item==null||((int?)item["condition"]??0)<=0?4:weapon switch {"old_sword"=>0,"sword"=>1,"dagger"=>2,"staff"=>3,"axe"=>5,_=>4};
            var roads=indoor?Array.Empty<DistrictRoad>() as IReadOnlyList<DistrictRoad>:Freeze((district["roads"] as JArray??new JArray()).Select(r=>new DistrictRoad(Point(r),(float)r["w"],(float)r["h"],(string)r["kind"])));
            return new DistrictFrame((float)district["width"],(float)district["height"],indoor,Point(indoor?hero["room"]:hero["scene"]),buildings,people,stations,actor,roads,(int?)world["phase"]??0,(string)world["seed"]+":"+(string)hero["location"],indoor?(string)district["type"]??"":"",indoor?(string)district["label"]??"":"",indoor&&district["exit"]!=null?Point(district["exit"]):default,occupants,walls,fixtures);
        }
        public static BattleFrame Battle(JObject frame)
        {
            var h=frame["hero"];var e=frame["enemy"];
            return new BattleFrame(
                new FighterFrame(Point(h),(int)h["hp"],(int)h["weapon"],null,0,0),
                new FighterFrame(Point(e),(int)e["hp"],0,(string)e["type"],(int)e["max"],(float)e["wind"]),
                (int)frame["stage"],(float)frame["dodgeTime"],(float)frame["attackWind"],(float)frame["cool"],(float)frame["facing"]);
        }
    }
}
