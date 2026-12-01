using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using HollowCrown.Core;
using HollowCrown.Compatibility;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using UnityEngine;

namespace HollowCrown.Unity
{
    // Native sprite scene. This is a technical vertical slice, not final art or UI.
    public sealed partial class WorldView : MonoBehaviour
    {
        private WorldSnapshot world;
        private ChronicleSession session;
        private JObject commandMenu;
        private string menuGroup="Время и быт";
        private string commandName="",commandArgs="[]";
        private JArray commandNames;
        private bool technical,visualRoute;
        private bool Full=>session!=null&&display!=null&&((int)display["version"]==17||(int)display["version"]==18);
        private JObject display;
        private Camera view;
        private GameObject layer, actor;
        private Sprite tile;
        private Texture2D texture;
        private District district;
        private Queue<GridPoint> route=new Queue<GridPoint>();
        private string seed="unity-parity-0", selected, status="", importPath="";
        private bool districtMode;
        private Vector2 scroll;
        private float clock;
        private const float Unit=.045f;
        public int LoadedVersion=>(int?)display?["version"]??0;
        public bool IsDistrict=>districtMode;
        public bool IsMoving=>route.Count>0;
        public string Status=>status;
        public JObject Snapshot=>display==null?null:(JObject)display.DeepClone();

        private static Color32 C(byte r,byte g,byte b)=>new Color32(r,g,b,255);
        private void Awake()
        {
            Application.targetFrameRate=60;
            var cameraObject=new GameObject("Chronicle Camera");
            cameraObject.transform.SetParent(transform,false);
            view=cameraObject.AddComponent<Camera>();view.orthographic=true;view.clearFlags=CameraClearFlags.SolidColor;
            cameraObject.AddComponent<AudioListener>();
            view.backgroundColor=C(34,40,33);view.nearClipPlane=.1f;view.farClipPlane=100;view.transform.position=new Vector3(0,0,-10);
            texture=new Texture2D(1,1,TextureFormat.RGBA32,false){filterMode=FilterMode.Point,wrapMode=TextureWrapMode.Clamp};
            texture.SetPixel(0,0,Color.white);texture.Apply();
            tile=Sprite.Create(texture,new Rect(0,0,1,1),new Vector2(.5f,.5f),1);
            importPath=Path.Combine(Application.persistentDataPath,"unity-preview.json");
            LoadDemo();
            StartQaIfRequested();
        }
        public void LoadDemo()
        {
            try
            {
                var demo=Resources.Load<TextAsset>("DemoWorld");
                if(demo==null)throw new InvalidOperationException("DemoWorld.json not found");
                if(!Import(demo.text))throw new InvalidOperationException(status);
            }
            catch(Exception e){status=e.Message;Debug.LogError(e);}
        }
        public bool Import(string json)
        {
            try{var raw=JObject.Parse(json);if((int)raw["version"]==17||(int)raw["version"]==18){EnsureSession();var r=JObject.Parse(session.Import(json));Accept(r,true);status="Хроника импортирована";}else SetWorld(WorldSnapshot.Decode(json));return true;}
            catch(Exception e){status=e.Message;return false;}
        }
        private void SetWorld(WorldSnapshot next)
        {
            world=next;display=world.Copy();commandMenu=null;selected=(string)display["hero"]["location"];seed=(string)display["seed"];districtMode=false;BuildMap();
        }
        public bool TryTrade(string good,bool buy)
        {
            try{if(Full)return Run("trade",new JArray(good,1,buy?"buy":"sell"));world.Trade(good,1,buy);display=world.Copy();status=buy?"Куплено":"Продано";return true;}
            catch(Exception e){status=e.Message;return false;}
        }
        public bool OpenDistrict()
        {
            if(!Full){status="Нужен импорт версии 17";return false;}
            selected=(string)display["hero"]["location"];districtMode=true;BuildDistrict();return true;
        }
        private void NewLayer()
        {
            route.Clear();visualRoute=false;actor=null;district=null;
            if(layer!=null){layer.SetActive(false);Destroy(layer);}
            layer=new GameObject("Native world geometry");layer.transform.SetParent(transform,false);
        }
        private GameObject Block(string name,float x,float y,float width,float height,Color color,int order,float angle=0,Transform parent=null)
        {
            var obj=new GameObject(name);obj.transform.SetParent(parent??layer.transform,false);
            obj.transform.localPosition=new Vector3(x,y,0);obj.transform.localScale=new Vector3(width,height,1);
            obj.transform.localRotation=Quaternion.Euler(0,0,angle);
            var sr=obj.AddComponent<SpriteRenderer>();sr.sprite=tile;sr.color=color;sr.sortingOrder=order;return obj;
        }
        private void Road(Vector2 a,Vector2 b,float width,Color color,int order)
        {
            var delta=b-a;var center=(a+b)*.5f;
            Block("Road",center.x,center.y,delta.magnitude+.1f,width,color,order,Mathf.Atan2(delta.y,delta.x)*Mathf.Rad2Deg);
        }
        private float PanelWidth=>Mathf.Min(360,Mathf.Max(190,Screen.width*.39f));
        private void Fit(float width,float height,Vector2 center)
        {
            float share=Mathf.Clamp01(1-PanelWidth/Mathf.Max(1,Screen.width));
            view.rect=new Rect(0,0,share,1);
            float aspect=Mathf.Max(.12f,Screen.width*share/Mathf.Max(1,Screen.height));
            view.orthographicSize=Mathf.Max(height*.55f,width*.55f/aspect);
            view.transform.position=new Vector3(center.x,center.y,-10);
        }
        private void BuildMap()
        {
            NewLayer();districtMode=false;
            var towns=WorldSnapshot.Objects(display["settlements"]).ToArray();
            var pos=towns.ToDictionary(t=>(string)t["id"],t=>new Vector2((int)t["x"]*.10f,-(int)t["y"]*.10f));
            var realms=WorldSnapshot.Objects(display["provinces"]).ToDictionary(t=>(string)t["id"],t=>(string)t["kingdom"]);
            var colors=new[]{C(108,124,91),C(137,105,82),C(102,119,128)};
            float minX=pos.Values.Min(v=>v.x)-1,maxX=pos.Values.Max(v=>v.x)+1,minY=pos.Values.Min(v=>v.y)-1,maxY=pos.Values.Max(v=>v.y)+1;
            Block("Terrain",(minX+maxX)/2,(minY+maxY)/2,maxX-minX+1,maxY-minY+1,C(52,65,43),-4);
            foreach(var r in WorldSnapshot.Objects(display["roads"]))
                Road(pos[(string)r["a"]],pos[(string)r["b"]],.10f,C(151,133,98),0);
            foreach(var t in towns)
            {
                var p=pos[(string)t["id"]];bool capital=(string)t["type"]=="столица";bool village=(string)t["type"]=="деревня";
                float size=capital?.58f:village?.23f:.40f;
                int k=int.Parse(realms[(string)t["province"]].Substring(1));
                Block("Shadow",p.x+.035f,p.y-.035f,size+.10f,size+.10f,C(28,34,27),1);
                Block((string)t["name"],p.x,p.y,size,size,colors[k%colors.Length],2);
                if(capital)Block("Crown",p.x,p.y,size*.45f,size*.45f,C(220,190,115),3);
                if((string)t["id"]==(string)display["hero"]["location"])
                    Block("Hero settlement",p.x,p.y-.38f,.25f,.12f,C(239,210,137),4);
            }
            Fit(maxX-minX,maxY-minY,new Vector2((minX+maxX)/2,(minY+maxY)/2));
        }
        private Vector2 Position(GridPoint p)=>new Vector2(p.X*Unit,-p.Y*Unit);
        private GridPoint HeroPoint()
        {
            var p=display["hero"]["room"]?.Type==JTokenType.Object?display["hero"]["room"]:display["hero"]["scene"];return new GridPoint((int)p["x"],(int)p["y"]);
        }
        private void BuildDistrict()
        {
            NewLayer();if(Full&&display["hero"]["room"]?.Type==JTokenType.Object){BuildInterior();return;}district=District.FromWorld(display,(string)display["hero"]["location"]);
            float width=District.Width*Unit,height=district.Height*Unit;
            Block("Ground",width/2,-height/2,width,height,C(77,88,60),-5);
            for(int i=0;i<district.Height/70;i++)
                Block("Street",width/2,-(64+70*i)*Unit,width,14*Unit,C(143,130,101),-3);
            for(int i=0;i<5;i++)
                Block("Lane",(6+78*i)*Unit,-height/2,11*Unit,height,C(130,120,93),-2);
            foreach(var b in district.Buildings)
            {
                var p=Position(new GridPoint(b.X+29,b.Y+23));float bw=58*Unit,bh=46*Unit;
                Block("Footprint "+b.Label,p.x,p.y,bw,bh,C(61,62,47),0);
                if(b.Stage==0){Block("Vacant plot",p.x,p.y,bw-.14f,bh-.14f,b.Owner=="hero"?C(152,134,85):C(100,111,77),1);continue;}
                bool stone=new[]{"castle","church","mint","court","jail","treasury"}.Contains(b.Type);
                Color walls=stone?C(145,144,128):C(153,124,91);
                Color roof=b.Type=="church"?C(77,96,98):stone?C(91,100,98):C(105,71,55);
                Block("Shadow",p.x+.12f,p.y-.13f,bw,bh,C(45,48,37),1);
                Block(b.Label,p.x,p.y,bw-.12f,bh-.12f,walls,2);
                if(b.Stage>=2)
                {
                    Block("Roof",p.x,p.y+.13f,bw-.06f,bh*.76f,roof,3);
                    Block("Roof ridge",p.x,p.y+.14f,bw-.18f,.065f,C(179,156,122),4);
                }
                if(b.Stage==3)
                {
                    Block("Door",p.x,p.y-bh*.40f,.25f,.20f,C(65,49,35),4);
                    if(b.Level>=2)Block("Extension",p.x+bw*.24f,p.y+.12f,bw*.30f,bh*.50f,C(110,110,92),5);
                }
                Vector2 entrance=Position(b.Entrance);
                Block("Entrance",entrance.x,entrance.y,.16f,.12f,b.Owner=="hero"?C(229,192,114):C(177,165,125),4);
            }
            if(Full){var residents=Query("residentPositions") as JArray;if(residents!=null)foreach(var r in residents){var p=Position(new GridPoint((int)r["x"],(int)r["y"]));Block((string)r["name"],p.x,p.y,.16f,.22f,C(131,146,112),6);}}
            var h=Position(HeroPoint());
            actor=new GameObject("Persistent hero");actor.transform.SetParent(layer.transform,false);actor.transform.localPosition=h;
            Block("Shadow",.035f,-.11f,.30f,.13f,C(38,42,30),7,0,actor.transform);
            Block("Body",0,0,.24f,.32f,C(177,162,112),8,0,actor.transform);
            Block("Head",0,.21f,.16f,.16f,C(203,167,128),9,0,actor.transform);
            Fit(width,height,new Vector2(width/2,-height/2));
        }
        public bool WalkTo(string id)
        {
            if(!districtMode||district==null)return false;
            var b=district.Buildings.FirstOrDefault(x=>x.Id==id);if(b==null)return false;
            if(Full)return Run("walk",new JArray(new JObject{["x"]=b.Entrance.X,["y"]=b.Entrance.Y}));
            var path=district.Route(HeroPoint(),b.Entrance);if(path==null){status="Нет маршрута";return false;}
            route=new Queue<GridPoint>(path);return true;
        }
        private bool Step(GridPoint p)
        {
            if(Full)return Run(display["hero"]["room"]?.Type==JTokenType.Object?"recordInteriorStep":"recordStep",new JArray(new JObject{["x"]=p.X,["y"]=p.Y}));
            if(!world.Step(p)){route.Clear();status="Перемещение недоступно";return false;}
            display["hero"]["scene"]["x"]=p.X;display["hero"]["scene"]["y"]=p.Y;
            if(actor!=null)actor.transform.localPosition=Position(p);return true;
        }
        private void Update()
        {
            if(battleActive){UpdateBattle();return;}
            if(!districtMode||route.Count==0)return;
            clock+=Time.unscaledDeltaTime;if(clock<.035f)return;clock=0;
            var next=route.Dequeue();if(visualRoute){if(actor!=null)actor.transform.localPosition=Position(next);if(route.Count==0)visualRoute=false;}else Step(next);
        }
        private void EconomyAction(Action fn,bool rebuild=false)
        {
            try{fn();display=world.Copy();if(rebuild){selected=(string)display["hero"]["location"];BuildMap();}status="Готово";}catch(Exception e){status=e.Message;}
        }
        private void EnsureSession()
        {
            if(session!=null)return;
            var asset=Resources.Load<TextAsset>("WorldKernel");if(asset==null)throw new InvalidOperationException("Run UnityCompatibility/prepare.py before opening Unity");
            session=new ChronicleSession(asset.text);
            var cat=JObject.Parse(session.Command("catalog"));commandNames=(JArray)cat["result"]["commands"];
        }
        private JToken Query(string method,JArray args=null)
        {
            var r=JObject.Parse(session.Command(method,(args??new JArray()).ToString(Formatting.None)));
            if((bool?)r["ok"]!=true){status=(string)r["error"];return null;}return r["result"];
        }
        private void RefreshMenu()
        {
            commandMenu=Query("menu") as JObject;
            var groups=commandMenu?["groups"] as JObject;
            if(groups!=null&&groups[menuGroup]==null)menuGroup=groups.Properties().FirstOrDefault()?.Name??"";
        }
        private void Accept(JObject r,bool reset=false)
        {
            if((bool?)r["ok"]!=true)throw new InvalidOperationException((string)r["error"]);
            var previous=(string)display?["hero"]?["location"];
            display=(JObject)r["world"];world=null;
            if(reset||previous!=(string)display["hero"]["location"]){selected=(string)display["hero"]["location"];seed=(string)display["seed"];districtMode=false;BuildMap();}
            else if(districtMode)BuildDistrict();else BuildMap();
            RefreshMenu();
        }
        public bool Run(string method,JArray args=null)
        {
            try{if(!Full||IsMoving||battleActive)return false;if(method=="battleStart")return StartBattle(args);var from=HeroPoint();var r=JObject.Parse(session.Command(method,(args??new JArray()).ToString(Formatting.None)));if((bool?)r["ok"]!=true)throw new InvalidOperationException((string)r["error"]);if(method=="walk")districtMode=true;Accept(r);if(method=="walk"&&r["result"] is JArray points&&points.Count>0&&actor!=null){actor.transform.localPosition=Position(from);route=new Queue<GridPoint>(points.Select(p=>new GridPoint((int)p["x"],(int)p["y"])));visualRoute=true;}status="Готово";return true;}
            catch(Exception e){status=e.Message;return false;}
        }
        private void BuildInterior()
        {
            var layout=Query("layout",new JArray((string)display["hero"]["room"]["building"])) as JObject;if(layout==null)return;
            float width=(int)layout["width"]*Unit,height=(int)layout["height"]*Unit;
            Block("Interior floor",width/2,-height/2,width,height,C(105,91,67),0);
            foreach(var station in (JArray)layout["stations"])
            {
                var p=Position(new GridPoint((int)station["x"]+(int)station["w"]/2,(int)station["y"]+(int)station["h"]/2));
                Block((string)station["label"],p.x,p.y,(int)station["w"]*Unit,(int)station["h"]*Unit,C(134,111,79),2);
            }
            var h=Position(HeroPoint());actor=Block("Hero",h.x,h.y,.24f,.32f,C(220,192,132),8);Fit(width,height,new Vector2(width/2,-height/2));
        }
        private void FullControls()
        {
            GUILayout.Label((string)display["hero"]["name"]+" · "+(string)display["hero"]["origin"]);
            GUILayout.Label("Монеты: "+(long)display["hero"]["gold"]);
            if(commandMenu==null){GUILayout.Label("Меню недоступно: "+status);return;}
            foreach(var item in (JArray)commandMenu["summary"])GUILayout.Label((string)item);
            GUI.enabled=!IsMoving;
            GUILayout.BeginHorizontal();if(GUILayout.Button("Карта"))BuildMap();if(GUILayout.Button("Район"))OpenDistrict();GUILayout.EndHorizontal();GUI.enabled=true;
            var groups=(JObject)commandMenu["groups"];foreach(var g in groups.Properties())if(GUILayout.Button((g.Name==menuGroup?"● ":"")+g.Name))menuGroup=g.Name;
            if(groups[menuGroup] is JArray list)foreach(var a in list)
            {
                string reason=(string)a["reason"];GUI.enabled=string.IsNullOrEmpty(reason)&&!IsMoving;
                if(GUILayout.Button((string)a["label"]+(reason==""?"":" · "+reason))){GUI.enabled=true;Run((string)a["method"],(JArray)a["args"]);break;}
                GUI.enabled=true;
            }
            if(Debug.isDebugBuild)technical=GUILayout.Toggle(technical,"Технический доступ ко всем командам");
            if(technical)
            {
                GUILayout.Label(string.Join(", ",commandNames.Select(x=>(string)x)));
                commandName=GUILayout.TextField(commandName);commandArgs=GUILayout.TextField(commandArgs);
                if(GUILayout.Button("Выполнить JSON-команду"))
                    try{if(commandName=="beginRealtime"||commandName=="checkpointRealtime")throw new InvalidOperationException("Боевые результаты нельзя вводить вручную");if(!commandNames.Any(x=>(string)x==commandName))throw new InvalidOperationException("Неизвестная команда");Run(commandName,JArray.Parse(commandArgs));}catch(Exception e){status=e.Message;}
            }
        }
        private void OnGUI()
        {
            float width=PanelWidth;
            GUILayout.BeginArea(new Rect(Screen.width-width,0,width,Screen.height),GUI.skin.box);
            scroll=GUILayout.BeginScrollView(scroll);
            GUILayout.Label("HOLLOW CROWN / U0.3");
            GUILayout.Label("Технический Unity-прототип");
            if(battleActive){BattleControls();GUILayout.Label(status);GUILayout.EndScrollView();GUILayout.EndArea();return;}
            if(Full)FullControls();
            else if(world!=null)
            {
                GUILayout.Label("Seed: "+(string)display["seed"]+" · схема "+world.Version);
                GUILayout.Label((string)display["hero"]["name"]+" · "+(string)display["hero"]["origin"]);
                GUILayout.Label("Монеты: "+(long)display["hero"]["gold"]+" · день "+(int)display["day"]);
                GUILayout.BeginHorizontal();
                if(GUILayout.Button("Карта"))BuildMap();
                if(GUILayout.Button("Район"))OpenDistrict();
                GUILayout.EndHorizontal();
                if(districtMode&&district!=null)
                {
                    GUILayout.Label((string)WorldSnapshot.Local(display)["name"]);
                    var point=HeroPoint();GUILayout.Label("Позиция: "+point.X+", "+point.Y);
                    GUILayout.BeginHorizontal();
                    foreach(var dir in new[]{new GridPoint(-2,0),new GridPoint(0,-2),new GridPoint(0,2),new GridPoint(2,0)})
                        if(GUILayout.Button(dir.X<0?"←":dir.X>0?"→":dir.Y<0?"↑":"↓")){route.Clear();Step(new GridPoint(point.X+dir.X,point.Y+dir.Y));}
                    GUILayout.EndHorizontal();
                    foreach(var b in district.Buildings)
                        if(GUILayout.Button(b.Label+" · "+(b.Stage==3?"ур. "+b.Level:"этап "+b.Stage)))WalkTo(b.Id);
                }
                else
                {
                    foreach(var s in WorldSnapshot.Objects(display["settlements"]))
                        if(GUILayout.Button((string)s["name"]+" · "+(string)s["type"]))selected=(string)s["id"];
                    if(selected!=null){var s=WorldSnapshot.Town(display,selected);GUILayout.Label((string)s["name"]+" · население "+(int)s["population"]+" · казна "+(long)s["treasury"]);}
                }
                if(world.Version==2)
                {
                    GUILayout.Label("Нативная экономика v2 (без новых механик 0.32)");
                    GUILayout.BeginHorizontal();
                    if(GUILayout.Button("День +1"))EconomyAction(()=>world.Advance(1));
                    if(GUILayout.Button("Неделя +7"))EconomyAction(()=>world.Advance(7));
                    GUILayout.EndHorizontal();
                    foreach(var j in WorldEconomy.Offers(display))
                    {
                        GUI.enabled=j.Reason=="";
                        if(GUILayout.Button(j.Name+" · "+j.Wage+(j.Reason==""?"":" · "+j.Reason)))EconomyAction(()=>world.Work(j.Id));
                        GUI.enabled=true;
                    }
                    GUILayout.Label("Соседние поселения");
                    foreach(var id in WorldEconomy.Neighbors(display))if(GUILayout.Button("В путь: "+(string)WorldSnapshot.Town(display,id)["name"]))EconomyAction(()=>world.Travel(id),true);
                }
                if(world.Version==17||world.Version==2)
                {
                    GUILayout.Label("Торговля в текущем поселении");
                    var town=WorldSnapshot.Local(display);
                    for(int i=0;i<(world.Version==2?4:WorldSnapshot.Goods.Length);i++)
                    {
                        string g=WorldSnapshot.Goods[i];GUILayout.Label(WorldSnapshot.Names[i]+" · "+(long)display["hero"]["cargo"][g]+" / рынок "+(long)town["stocks"][g]);
                        GUILayout.BeginHorizontal();
                        if(GUILayout.Button("Купить "+WorldSnapshot.Price(town,g)))TryTrade(g,true);
                        if(GUILayout.Button("Продать "+Math.Max(1,(int)Math.Floor(WorldSnapshot.Price(town,g)*.65))))TryTrade(g,false);
                        GUILayout.EndHorizontal();
                    }
                }
            }
            GUILayout.Label("Новый мир 0.33 · государственная карьера");
            seed=GUILayout.TextField(seed,80);
            if(GUILayout.Button("Новый seed"))
                try{EnsureSession();Accept(JObject.Parse(session.Command("generateOffice",new JArray(seed).ToString(Formatting.None))),true);status="Сгенерирован мир 0.33.";}catch(Exception e){status=e.Message;}
            if(GUILayout.Button("Демонстрационный мир 0.32"))LoadDemo();
            GUILayout.Label("Импорт / отдельный файл Unity");
            importPath=GUILayout.TextField(importPath);
            if(GUILayout.Button("Импорт JSON"))
                try{Import(File.ReadAllText(importPath));}catch(Exception e){status=e.Message;}
            if(display!=null&&GUILayout.Button("Экспорт в unity-preview.json"))
                try
                {
                    string path=Path.Combine(Application.persistentDataPath,"unity-preview.json");
                    Directory.CreateDirectory(Application.persistentDataPath);
                    string temp=path+".tmp";File.WriteAllText(temp,Full?display.ToString(Formatting.None):world.Encode());
                    if(File.Exists(path))File.Replace(temp,path,path+".bak");else File.Move(temp,path);
                    status="Сохранено: "+path;
                }
                catch(Exception e){status=e.Message;}
            GUILayout.Label(status);
            GUILayout.EndScrollView();GUILayout.EndArea();
        }
        private void OnDestroy(){StopBattleVisuals();if(tile!=null)Destroy(tile);if(texture!=null)Destroy(texture);}
    }
}
