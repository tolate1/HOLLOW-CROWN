using System;
using System.Collections.Generic;
using Newtonsoft.Json.Linq;
using HollowCrown.Client;

public static class RenderProjectionTests
{
    public static void Run()
    {
        int n=0;void Check(bool v,string label){n++;if(!v)throw new Exception("Render projection: "+label);}
        var world=JObject.Parse(@"{""hero"":{""location"":""a"",""scene"":{""x"":4,""y"":6},""room"":null},""settlements"":[{""id"":""a"",""name"":""A"",""type"":""столица"",""x"":1,""y"":2},{""id"":""b"",""name"":""B"",""type"":""village"",""x"":3,""y"":5}],""roads"":[{""a"":""a"",""b"":""b""}]}");
        var map=RenderProjection.Map(world);
        Check(map.HeroLocation=="a"&&map.Towns.Count==2&&map.Roads.Count==1,"map shape");
        Check(map.Towns[1].Position==new RenderPoint(3,5)&&map.Roads[0].B=="b","position and road");
        world["settlements"][1]["x"]=900;world["hero"]["location"]="b";
        Check(map.HeroLocation=="a"&&map.Towns[1].Position.X==3,"map detached");
        Check(((IList<MapTown>)map.Towns).IsReadOnly,"town list read only");
        var district=JObject.Parse(@"{""width"":100,""height"":80,""buildings"":[{""x"":10,""y"":20,""w"":30,""h"":40,""stage"":0,""type"":""hall"",""label"":""Hall""}]}");
        var people=JArray.Parse(@"[{""x"":9,""y"":8}]");
        var view=RenderProjection.District(world,district,people);
        Check(view.HeroActor==4,"unarmed hero projection");
        Check(!view.Indoor&&view.Hero==new RenderPoint(4,6)&&view.Width==100&&view.Height==80,"outdoor geometry");
        Check(view.Buildings[0].Stage==0&&view.Buildings[0].Width==30&&view.Residents[0].Position.X==9&&view.Stations.Count==0,"outdoor layers");
        people[0]["x"]=500;district["buildings"][0]["w"]=999;
        Check(view.Residents[0].Position.X==9&&view.Buildings[0].Width==30,"district detached");
        world["hero"]["gear"]=JObject.Parse(@"{""equipped"":{""weapon"":""staff""},""items"":[{""id"":""staff"",""condition"":100}]}");
        Check(RenderProjection.District(world,district,people).HeroActor==3,"staff projection");
        world["hero"]["gear"]["items"][0]["condition"]=0;
        Check(RenderProjection.District(world,district,people).HeroActor==4,"broken weapon projection");
        world["hero"]["room"]=JObject.Parse(@"{""x"":7,""y"":8}");
        var room=RenderProjection.District(world,JObject.Parse(@"{""width"":40,""height"":50,""type"":""house"",""label"":""Home"",""walls"":[{""x"":16,""y"":0,""w"":4,""h"":12}],""fixtures"":[{""x"":24,""y"":18,""w"":8,""h"":6,""kind"":""crate""}],""exit"":{""x"":20,""y"":46},""stations"":[{""approach"":{""x"":1,""y"":2},""label"":""Bed"",""kind"":""bed"",""id"":""station:0"",""x"":4,""y"":6,""w"":10,""h"":12}]}"),people);
        Check(room.Indoor&&room.Hero==new RenderPoint(7,8)&&room.Stations[0].Label=="Bed","indoor geometry");
        Check(room.Buildings.Count==0&&room.Residents.Count==0,"indoor clears outdoor layers");
        Check(room.RoomType=="house"&&room.Exit==new RenderPoint(20,46)&&room.Stations[0].Kind=="bed"&&room.Stations[0].Width==10&&room.Stations[0].Position==new RenderPoint(4,6),"interior furniture projection");
        Check(room.Walls.Count==1&&room.Walls[0].Position==new RenderPoint(16,0)&&room.Walls[0].Height==12,"partition projection");
        Check(room.Fixtures.Count==1&&room.Fixtures[0].Kind=="crate"&&room.Fixtures[0].Width==8,"fixture projection");
        var raw=JObject.Parse(@"{""hero"":{""x"":1,""y"":2,""hp"":99,""weapon"":3},""enemy"":{""x"":4,""y"":5,""hp"":20,""type"":""scout"",""max"":30,""wind"":0.4},""stage"":2,""dodgeTime"":0.1,""attackWind"":0.2,""cool"":0.3,""facing"":1.5}");
        var fight=RenderProjection.Battle(raw);
        Check(fight.Hero.Hp==99&&fight.Hero.Weapon==3&&fight.Enemy.Type=="scout"&&fight.Enemy.Max==30,"combat actors");
        Check(fight.Stage==2&&fight.DodgeTime==.1f&&fight.AttackWind==.2f&&fight.Cool==.3f&&fight.Facing==1.5f&&fight.Enemy.Wind==.4f,"animation parameters");
        raw["hero"]["hp"]=1;Check(fight.Hero.Hp==99,"battle detached");
        Console.WriteLine($"Render projection checks: {n} passed");
    }
}
