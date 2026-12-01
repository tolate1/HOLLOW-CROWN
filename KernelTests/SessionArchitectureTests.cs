using System;
using System.IO;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using HollowCrown.Client;
using HollowCrown.Compatibility;

public static class SessionArchitectureTests
{
    public static void Run(string bundle)
    {
        int n=0;
        void Check(bool v,string label){n++;if(!v)throw new Exception("Session: "+label);}
        void Reject(Action a,string label){bool rejected=false;try{a();}catch(Exception){rejected=true;}Check(rejected,label);}
        var dir=Path.Combine(Path.GetTempPath(),"hc-session-"+Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(dir);
        try{
            var path=Path.Combine(dir,"save.json");
            var bridge=new ChronicleSession(bundle);
            var session=new SessionState(bridge.Command);
            Reject(()=>session.ReadWorld(),"no state before generate");
            var response=session.Execute("generateFamilies",new JArray("session-boundary-01"));
            var initial=session.ReadWorld();
            Check(session.Revision==1&&(int)initial["version"]==23,"generate and revision");
            response["world"]["hero"]["gold"]=999999;
            Check(JToken.DeepEquals(initial,session.ReadWorld()),"response isolated");
            var view=session.ReadWorld();view["hero"]["gold"]=999998;
            Check(JToken.DeepEquals(initial,session.ReadWorld()),"view isolated");
            var menu=new MenuPresentation();menu.Replace((JObject)session.Execute("menu")["result"]);
            Check(session.Revision==1,"query not a revision");
            Check(menu.Groups.Count>0&&menu.Selected.Actions.Count>0,"real kernel menu projection");
            Reject(()=>session.Execute("eval",new JArray("1+1")),"unknown command");
            Reject(()=>session.Execute("walk",new JArray(new JObject{["x"]=-1,["y"]=-1})),"invalid movement");
            Check(session.Revision==1&&JToken.DeepEquals(initial,session.ReadWorld()),"rejected actions leave snapshot");
            session.Save(path);Check(JToken.DeepEquals(initial,JObject.Parse(SaveStore.Read(path))),"save authentic state");
            session.Execute("advance",new JArray(1));Check(session.Revision==2&&(int)session.ReadWorld()["day"]==1,"new revision");
            session.Load(path);Check(session.Revision==3&&JToken.DeepEquals(initial,session.ReadWorld()),"load restores original");
            SaveStore.Write(path,"not json");Reject(()=>session.Load(path),"corrupt save");
            Check(session.Revision==3&&JToken.DeepEquals(initial,session.ReadWorld()),"corrupt load atomic");
            var forged=(JObject)initial.DeepClone();forged["hero"]["gold"]=999999;
            SaveStore.Write(path,forged.ToString(Formatting.None));Reject(()=>session.Load(path),"forged money");
            Check(session.Revision==3&&JToken.DeepEquals(initial,session.ReadWorld()),"forged load atomic");
            session.Save(path);Reject(()=>SaveStore.Write(path,""),"empty replacement rejected");
            Check(JToken.DeepEquals(initial,JObject.Parse(SaveStore.Read(path))),"old file intact");
            Reject(()=>SaveStore.Write(path,new string('x',SaveStore.MaxBytes+1)),"oversize replacement rejected");
            Check(JToken.DeepEquals(initial,JObject.Parse(SaveStore.Read(path))),"old file intact after size rejection");
            Check(Directory.GetFiles(dir,"*.tmp").Length==0,"no temporary leaks");
            var legacy=session.Execute("generate",new JArray("session-legacy"))["world"];
            SaveStore.Write(path,legacy.ToString(Formatting.None));session.Load(path);
            Check((int)session.ReadWorld()["version"]==23&&JToken.DeepEquals(legacy["hero"]["gold"],session.ReadWorld()["hero"]["gold"]),"v17 migration");
            // Transport stub isolates the lifecycle guard; real combat remains covered by legacy and native QA.
            var fake=new SessionState((m,a)=>m=="battleStart"?"{\"ok\":true,\"result\":{}}":m=="battleCheckpoint"?"{\"ok\":true,\"paused\":true}":"{\"ok\":true,\"world\":{}}");
            fake.Execute("generate");fake.Execute("battleStart");
            Check(fake.BattleActive,"battle lifecycle starts");
            Reject(()=>fake.Save(path),"cannot save live battle");Reject(()=>fake.Load(path),"cannot load live battle");
            fake.Execute("battleCheckpoint");Check(!fake.BattleActive,"checkpoint unlocks");
            Console.WriteLine(new JObject{["sessionArchitectureChecks"]=n,["status"]="passed",["realKernel"]=true,["battleGuard"]="transport stub; native battle tested separately"}.ToString(Formatting.None));
        }finally{Directory.Delete(dir,true);}
    }
}
