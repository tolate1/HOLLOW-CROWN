using System;
using Newtonsoft.Json.Linq;
using HollowCrown.Client;
public static class ChronicleHudTests
{
    public static void Run()
    {
        int n=0;void Check(bool v,string label){n++;if(!v)throw new Exception("HUD: "+label);}
        var w=JObject.Parse(@"{""day"":4,""phase"":2,""hero"":{""location"":""a"",""gold"":17,""alive"":true,""legalStatus"":""free"",""vitals"":{""health"":81,""hunger"":23,""fatigue"":39},""reputation"":8,""politics"":{""influence"":5}},""settlements"":[{""id"":""a"",""name"":""Town"",""province"":""p"",""population"":100,""treasury"":42,""unrest"":15}],""provinces"":[{""id"":""p"",""kingdom"":""k""}],""kingdoms"":[{""id"":""k"",""name"":""Realm""}]}");
        var h=ChronicleHud.Project(w);
        Check(h.Location=="Town"&&h.Realm=="Realm","place");Check(h.Period=="Вечер"&&h.Day==4,"time");Check(h.Gold==17&&h.Health==81&&h.Hunger==23&&h.Fatigue==39,"vitals");
        Check(h.Population==100&&h.Treasury==42&&h.Unrest==15,"town statistics");Check(h.Reputation==8&&h.Influence==5,"standing");
        w["hero"]["gold"]=99;Check(h.Gold==17,"detached");
        w["hero"]["legalStatus"]="wanted";Check(ChronicleHud.Project(w).Condition=="В розыске","legal status");
        w["justice"]=JObject.Parse(@"{""custody"":{}}");Check(ChronicleHud.Project(w).Condition=="Под стражей","custody priority");
        w["hero"]["alive"]=false;Check(ChronicleHud.Project(w).Condition=="Хроника завершена","death priority");
        Console.WriteLine($"Chronicle HUD checks: {n} passed");
    }
}
