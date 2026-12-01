using System;
using System.Collections;
using System.IO;
using System.Linq;
using HollowCrown.Core;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using UnityEngine;

namespace HollowCrown.Unity
{
    // Runs inside a real standalone player with graphics enabled. Never uses fake Unity screenshots.
    public sealed partial class WorldView
    {
        private bool qaDriving;
        private string qaOutput;
        private readonly JArray qaChecks=new JArray(),qaScreens=new JArray();
        private void StartQaIfRequested()
        {
            var args=Environment.GetCommandLineArgs();int i=Array.IndexOf(args,"-hc-smoke");
            if(i<0)return;
            qaOutput=Path.GetFullPath(i+1<args.Length?args[i+1]:"HollowCrown-QA");
            Directory.CreateDirectory(qaOutput);
            qaDriving=true;StartCoroutine(QaSequence());
        }
        private void QaCheck(bool ok,string label)
        {
            qaChecks.Add(new JObject{["check"]=label,["passed"]=ok});
            if(!ok)throw new InvalidOperationException(label+" · "+status);
        }
        private IEnumerator Capture(string label)
        {
            yield return new WaitForEndOfFrame();
            var tex=ScreenCapture.CaptureScreenshotAsTexture();
            if(tex==null)throw new InvalidOperationException("Screen capture unavailable");
            try
            {
                QaCheck(tex.width>=320&&tex.height>=240,"capture size "+label);
                byte[] png=tex.EncodeToPNG();
                QaCheck(png!=null&&png.Length>5000,"nonempty screenshot "+label);
                string file=label+".png";File.WriteAllBytes(Path.Combine(qaOutput,file),png);
                qaScreens.Add(new JObject{["file"]=file,["width"]=tex.width,["height"]=tex.height,["bytes"]=png.Length});
            }
            finally{Destroy(tex);}
        }
        private void QaFinish(string error)
        {
            var report=new JObject{["status"]=error==null?"passed":"failed",["error"]=error,["unity"]=Application.unityVersion,["platform"]=Application.platform.ToString(),["graphicsDevice"]=SystemInfo.graphicsDeviceName,["graphicsApi"]=SystemInfo.graphicsDeviceType.ToString(),["width"]=Screen.width,["height"]=Screen.height,["checks"]=qaChecks,["screenshots"]=qaScreens};
            File.WriteAllText(Path.Combine(qaOutput,"runtime-report.json"),report.ToString(Formatting.Indented));
            if(error!=null)Debug.LogError(error);else Debug.Log("HOLLOW_CROWN_NATIVE_PLAYER_SMOKE_PASSED");
            Application.Quit(error==null?0:1);
        }
        private IEnumerator QaSequence()
        {
            // Catch exceptions from nested iterators and emit an honest failure report.
            var stack=new System.Collections.Generic.Stack<IEnumerator>();stack.Push(QaSteps());
            while(stack.Count>0)
            {
                var current=stack.Peek();bool moved=false;object value=null;string error=null;
                try{moved=current.MoveNext();if(moved)value=current.Current;}catch(Exception e){error=e.ToString();}
                if(error!=null){QaFinish(error);yield break;}
                if(!moved){stack.Pop();continue;}
                if(value is IEnumerator child){stack.Push(child);continue;}
                yield return value;
            }
            QaFinish(null);
        }
        private IEnumerator QaSteps()
        {
            yield return null;
            QaCheck(LoadedVersion==17,"original full world loaded");
            QaCheck(SystemInfo.graphicsDeviceType!=UnityEngine.Rendering.GraphicsDeviceType.Null,"real graphics device");
            QaCheck(Resources.Load<Texture2D>("LegacyArt/actors")!=null,"original actor atlas imported");
            for(int stage=1;stage<=4;stage++)QaCheck(Resources.Load<Texture2D>("LegacyArt/stage"+stage)!=null,"original stage "+stage+" imported");
            foreach(int cue in new[]{90,125,126,127,190,310,390,540,660})QaCheck(Resources.Load<AudioClip>("LegacyArt/cue"+cue)!=null,"audio imported "+cue);
            yield return Capture("01-world");
            QaCheck(OpenDistrict(),"district opened");
            yield return Capture("02-district");
            var d=District.FromWorld(display,(string)display["hero"]["location"]);
            var b=d.Buildings.First();
            QaCheck(WalkTo(b.Id),"walk started");
            float deadline=Time.realtimeSinceStartup+30f;
            while(IsMoving&&Time.realtimeSinceStartup<deadline)yield return null;
            QaCheck(!IsMoving&&HeroPoint().Equals(b.Entrance),"walk reached exact entrance");
            yield return Capture("03-walk");
            int day=(int)display["day"];
            QaCheck(Run("advance",new JArray(1))&&(int)display["day"]==day+1,"full daily simulation");
            // Explicit QA fixture, not a naturally earned weapon or prepared game balance claim.
            var generated=JObject.Parse(session.Generate("unity-live-smoke-spar-true"));
            QaCheck((bool?)generated["ok"]==true,"combat fixture generated");
            var fixture=(JObject)generated["world"];var h=fixture["hero"];
            h["legalStatus"]="free";foreach(var c in h["knowledge"]["cases"])c["paid"]=true;
            h["vitals"]["health"]=100;
            h["gear"]["items"]=new JArray(new JObject{["id"]="sword",["condition"]=100,["quality"]=2});
            h["gear"]["equipped"]=new JObject{["weapon"]="sword",["armor"]=JValue.CreateNull(),["shield"]=JValue.CreateNull()};
            QaCheck(Import(fixture.ToString(Formatting.None)),"combat fixture imported");
            QaCheck(OpenDistrict(),"combat district");
            var hall=District.FromWorld(display,(string)display["hero"]["location"]).Buildings.First(x=>x.Type=="hall"||x.Type=="elder");
            QaCheck(WalkTo(hall.Id),"walk to hall");deadline=Time.realtimeSinceStartup+30f;
            while(IsMoving&&Time.realtimeSinceStartup<deadline)yield return null;
            QaCheck(!IsMoving&&HeroPoint().Equals(hall.Entrance),"hall reached");
            QaCheck(Run("patrol",new JArray("spar")),"spar started");
            QaCheck(Run("battleStart",new JArray("unity_player_smoke"))&&battleActive,"real-time battle loaded");
            QaCheck(atlas!=null&&backgroundSprite!=null,"original art attached to live sprites");
            yield return Capture("04-battle");
            int frames=0;
            while(battleActive&&frames++<1400)
            {
                var p=battleFrame["hero"];var e=battleFrame["enemy"];
                float dx=(float)e["x"]-(float)p["x"],dy=(float)e["y"]-(float)p["y"];
                float distance=Mathf.Sqrt(dx*dx+dy*dy);
                BattleResult("battleTick",new JArray(.025,distance>22?Math.Sign(dx):0,distance>22&&Mathf.Abs(dy)>3?Math.Sign(dy):0,distance<=22,false));
                if(battleActive)RenderBattle();
                if(frames==18&&battleActive)yield return Capture("05-battle-motion");
                if(frames%4==0)yield return null;
            }
            QaCheck(!battleActive&&display["hero"]["adventure"]["encounter"].Type==JTokenType.Null,"battle resolved");
            QaCheck((int)display["hero"]["adventure"]["wins"]==1&&(bool)display["hero"]["alive"],"actual victory persisted");
            QaCheck((int)display["hero"]["gear"]["items"][0]["condition"]<100,"wear persisted");
            QaCheck(File.Exists(Path.Combine(qaOutput,"qa-save.json")),"save created");
            QaCheck(Import(File.ReadAllText(Path.Combine(qaOutput,"qa-save.json"))),"saved state reloaded");
            QaCheck((int)display["hero"]["adventure"]["wins"]==1,"victory retained after reload");
            yield return Capture("06-returned");
        }
    }
}
