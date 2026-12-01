using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using HollowCrown.Core;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using UnityEngine;

namespace HollowCrown.Unity
{
    // Rendering/input adapter; original combat movement, AI and damage execute inside ChronicleSession.
    public sealed partial class WorldView
    {
        private bool battleActive;
        private JObject battleFrame;
        private JArray battleGeometry;
        private GameObject battleHero,battleEnemy;
        private SpriteRenderer heroSprite,enemySprite;
        private SpriteRenderer enemyWind;
        private Sprite[] atlas;
        private Sprite backgroundSprite;
        private AudioSource battleAudio;
        private float mobileX,mobileY,mobileUntil,accum;
        private bool attackInput,dodgeInput;
        private readonly Dictionary<int,AudioClip> battleCues=new Dictionary<int,AudioClip>();
        private bool StartBattle(JArray args)
        {
            var r=JObject.Parse(session.Command("battleStart",(args??new JArray("unity_"+Guid.NewGuid().ToString("N"))).ToString(Formatting.None)));
            if((bool?)r["ok"]!=true)throw new InvalidOperationException((string)r["error"]);
            display=(JObject)r["world"];battleFrame=(JObject)r["result"];battleGeometry=(JArray)r["geometry"];
            battleActive=true;districtMode=false;accum=0;attackInput=dodgeInput=false;mobileUntil=0;
            BuildBattle();SaveBattleFile();status="Экшен-бой";return true;
        }
        private void StopBattleVisuals()
        {
            if(atlas!=null){foreach(var s in atlas)if(s!=null)Destroy(s);atlas=null;}
            if(backgroundSprite!=null){Destroy(backgroundSprite);backgroundSprite=null;}
        }
        private void BuildBattle()
        {
            NewLayer();StopBattleVisuals();
            int stage=(int)battleFrame["stage"];
            var back=Resources.Load<Texture2D>("LegacyArt/stage"+stage);
            if(back!=null)
            {
                back.filterMode=FilterMode.Point;backgroundSprite=Sprite.Create(back,new Rect(0,0,back.width,back.height),new Vector2(.5f,.5f),1/Unit);
                var o=new GameObject("Original stage art");o.transform.SetParent(layer.transform,false);o.transform.localPosition=new Vector3(150*Unit,-100*Unit,0);
                var sr=o.AddComponent<SpriteRenderer>();sr.sprite=backgroundSprite;sr.sortingOrder=-10;
            }
            else
            {
                Block("Ground",150*Unit,-100*Unit,900*Unit,800*Unit,C(77,88,60),-5);
                foreach(var b in battleGeometry)
                {
                    float x=(float)b["x"],y=(float)b["y"],w=(float)b["w"],h=(float)b["h"];
                    Block("Collision geometry",(x+w/2)*Unit,-(y+h/2)*Unit,w*Unit,h*Unit,C(111,102,83),1);
                }
            }
            var tex=Resources.Load<Texture2D>("LegacyArt/actors");
            if(tex!=null)
            {
                tex.filterMode=FilterMode.Point;atlas=new Sprite[288];
                for(int i=0;i<atlas.Length;i++){int x=i%18*64,y=tex.height-(i/18+1)*64;atlas[i]=Sprite.Create(tex,new Rect(x,y,64,64),new Vector2(.5f,24f/64f),1/Unit);}
            }
            battleHero=NewActor("Hero",C(190,179,128),out heroSprite);
            battleEnemy=NewActor("Enemy",C(171,93,76),out enemySprite);
            var wind=Block("Enemy attack warning",0,0,1.1f,1.1f,new Color(1,.4f,.18f,.25f),3);enemyWind=wind.GetComponent<SpriteRenderer>();
            battleAudio=GetComponent<AudioSource>()??gameObject.AddComponent<AudioSource>();battleAudio.playOnAwake=false;battleAudio.spatialBlend=0;
            Fit(180*Unit,150*Unit,Vector2.zero);view.orthographicSize=3.8f;RenderBattle();
        }
        private GameObject NewActor(string name,Color color,out SpriteRenderer sr)
        {
            var o=new GameObject(name);o.transform.SetParent(layer.transform,false);sr=o.AddComponent<SpriteRenderer>();sr.sortingOrder=10;
            if(atlas==null){sr.sprite=tile;sr.color=color;o.transform.localScale=new Vector3(.35f,.7f,1);}
            return o;
        }
        private static int Dir(float angle)
        {
            float x=Mathf.Cos(angle),y=Mathf.Sin(angle);return Mathf.Abs(x)>=Mathf.Abs(y)?(x>=0?0:1):(y>=0?3:2);
        }
        private void SetActor(GameObject obj,SpriteRenderer sr,JToken p,int index,int dir,int phase)
        {
            obj.transform.localPosition=new Vector3((float)p["x"]*Unit,-(float)p["y"]*Unit,0);
            sr.sortingOrder=20+Mathf.RoundToInt((float)p["y"])+300;
            if(atlas!=null){sr.sprite=atlas[Mathf.Clamp(index*32+dir*8+phase,0,atlas.Length-1)];obj.transform.localScale=Vector3.one;}
        }
        private void RenderBattle()
        {
            if(battleFrame==null||battleHero==null)return;
            var h=battleFrame["hero"];var e=battleFrame["enemy"];int weapon=(int)h["weapon"];
            int index=Array.IndexOf(new[]{0,1,3,5,6,7},weapon);if(index<0)index=4;
            int heroPhase=(float)battleFrame["dodgeTime"]>0?7:(float)battleFrame["attackWind"]>0?5:(float)battleFrame["cool"]>.25f?6:1+(int)(Time.unscaledTime*10)%4;
            int enemyIndex=(string)e["type"]=="scout"?7:(string)e["type"]=="knight"?8:6;
            float enemyAngle=Mathf.Atan2((float)h["y"]-(float)e["y"],(float)h["x"]-(float)e["x"]);
            SetActor(battleHero,heroSprite,h,index,Dir((float)battleFrame["facing"]),heroPhase);
            SetActor(battleEnemy,enemySprite,e,enemyIndex,Dir(enemyAngle),(float)e["wind"]>0?5:1+(int)(Time.unscaledTime*10)%4);
            battleEnemy.SetActive((int)e["hp"]>0);enemyWind.enabled=(float)e["wind"]>0;enemyWind.transform.localPosition=battleEnemy.transform.localPosition;
            view.transform.position=new Vector3(battleHero.transform.localPosition.x,battleHero.transform.localPosition.y,-10);
        }
        private void Cue(int cue)
        {
            if(!battleCues.TryGetValue(cue,out var clip)){clip=Resources.Load<AudioClip>("LegacyArt/cue"+cue);battleCues[cue]=clip;}
            if(clip!=null&&battleAudio!=null)battleAudio.PlayOneShot(clip,.8f);
        }
        private void SaveBattleFile()
        {
            try
            {
                string path=qaDriving?Path.Combine(qaOutput,"qa-save.json"):Path.Combine(Application.persistentDataPath,"unity-preview.json"),temp=path+".tmp";
                Directory.CreateDirectory(Application.persistentDataPath);File.WriteAllText(temp,display.ToString(Formatting.None));
                if(File.Exists(path))File.Replace(temp,path,path+".bak");else File.Move(temp,path);
            }
            catch(Exception e){status="Ошибка сохранения: "+e.Message;}
        }
        private void UpdateBattle()
        {
            try
            {
                if(qaDriving)return;
                if(Input.GetKeyDown(KeyCode.Space))attackInput=true;if(Input.GetKeyDown(KeyCode.LeftShift))dodgeInput=true;
                int dx=(Input.GetKey(KeyCode.RightArrow)||Input.GetKey(KeyCode.D)?1:0)-(Input.GetKey(KeyCode.LeftArrow)||Input.GetKey(KeyCode.A)?1:0);
                int dy=(Input.GetKey(KeyCode.DownArrow)||Input.GetKey(KeyCode.S)?1:0)-(Input.GetKey(KeyCode.UpArrow)||Input.GetKey(KeyCode.W)?1:0);
                if(Time.unscaledTime<mobileUntil){dx=(int)mobileX;dy=(int)mobileY;}
                accum=Mathf.Min(.10f,accum+Time.unscaledDeltaTime);
                while(accum>=.025f&&battleActive)
                {
                    accum-=.025f;
                    var args=new JArray(.025,dx,dy,attackInput,dodgeInput);attackInput=dodgeInput=false;
                    BattleResult("battleTick",args);
                }
                if(battleActive)RenderBattle();
            }
            catch(Exception e){status=e.Message;PauseBattle();}
        }
        private void BattleResult(string method,JArray args=null)
        {
            var r=JObject.Parse(session.Command(method,(args??new JArray()).ToString(Formatting.None)));
            if((bool?)r["ok"]!=true)throw new InvalidOperationException((string)r["error"]);
            var next=(JObject)r["result"];
            if((int)next["hero"]["hp"]<(int)battleFrame["hero"]["hp"])Cue(90);
            if((int)next["enemy"]["hp"]<(int)battleFrame["enemy"]["hp"])Cue(125);
            if((float)next["attackWind"]>(float)battleFrame["attackWind"])Cue(190);
            if((float)next["dodgeTime"]>(float)battleFrame["dodgeTime"])Cue(310);
            battleFrame=next;
            if(r["world"] is JObject w){display=w;SaveBattleFile();}
            if((bool?)r["finished"]==true||(bool?)r["paused"]==true)
            {
                battleActive=false;StopBattleVisuals();districtMode=false;BuildMap();RefreshMenu();status=(bool?)r["finished"]==true?"Сражение завершено":"Сражение сохранено";return;
            }
            if((bool?)next["playing"]!=true)throw new InvalidOperationException("Сеанс остановлен: "+(string)next["message"]);
        }
        private void PauseBattle()
        {
            if(!battleActive)return;
            try{BattleResult("battleCheckpoint");}catch(Exception e){status=e.Message;}
        }
        private void OnApplicationPause(bool paused){if(paused)PauseBattle();}
        private void OnApplicationQuit(){PauseBattle();}
        private void BattleControls()
        {
            var h=battleFrame["hero"];var e=battleFrame["enemy"];
            GUILayout.Label("Экшен-бой · исходное игровое ядро");
            GUILayout.Label("Здоровье: "+(int)h["hp"]+" / 100");
            GUILayout.Label("Противник: "+(int)e["hp"]+" / "+(int)e["max"]);
            GUILayout.Label("WASD / стрелки · пробел · Shift");
            GUILayout.BeginHorizontal();
            foreach(var dir in new[]{new Vector2(-1,0),new Vector2(0,-1),new Vector2(0,1),new Vector2(1,0)})
                if(GUILayout.RepeatButton(dir.x<0?"←":dir.x>0?"→":dir.y<0?"↑":"↓")){mobileX=dir.x;mobileY=dir.y;mobileUntil=Time.unscaledTime+.15f;}
            GUILayout.EndHorizontal();
            if(GUILayout.Button("Удар"))attackInput=true;
            if(GUILayout.Button("Уклонение"))dodgeInput=true;
            if(GUILayout.Button("Отступить"))
                try{BattleResult("battleRetreat");}catch(Exception err){status=err.Message;}
            if(GUILayout.Button("Сохранить и выйти из боя"))PauseBattle();
        }
    }
}
