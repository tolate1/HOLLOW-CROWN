using Godot;
using System;
using System.Linq;
using Newtonsoft.Json.Linq;

public partial class MapCanvas : Control
{
    public JObject World,District,Battle;
    public JArray Residents;
    public string Mode="map";
    public Vector2? VisualHero;
    public bool HeroMoving,EnemyMoving;
    public Action<Vector2> TargetClicked;
    Vector2 offset;
    float zoom=1;
    Texture2D atlas;
    readonly System.Collections.Generic.Dictionary<int,Texture2D> stages=new();
    public static Vector2 P(JToken p)=>new Vector2((float)p["x"],(float)p["y"]);
    static Color C(string hex)=>new Color(hex);
    Vector2 At(Vector2 p)=>offset+p*zoom;
    Rect2 Rect(float x,float y,float w,float h)=>new Rect2(At(new Vector2(x,y)),new Vector2(w,h)*zoom);
    void Fit(float w,float h,float x=0,float y=0)
    {
        zoom=Math.Max(.1f,Math.Min((Size.X-28)/w,(Size.Y-28)/h));offset=(Size-new Vector2(w,h)*zoom)/2-new Vector2(x,y)*zoom;
    }
    void TextAt(Vector2 p,string s,int size=13,Color? c=null)
    {DrawString(ThemeDB.FallbackFont,p,s,HorizontalAlignment.Left,-1,size,c??C("d6cfb7"));}
    void Block(Rect2 r,string c)=>DrawRect(r,C(c));
    public override void _Ready()
    {
        MouseFilter=MouseFilterEnum.Stop;
        Resized+=QueueRedraw;
        atlas=GD.Load<Texture2D>("res://Content/LegacyArt/actors.png");
        for(int i=1;i<=4;i++)stages[i]=GD.Load<Texture2D>("res://Content/LegacyArt/stage"+i+".png");
    }
    public override void _GuiInput(InputEvent e)
    {
        if(e is InputEventMouseButton m&&m.Pressed&&m.ButtonIndex==MouseButton.Left&&Mode=="district")
        {
            var p=(m.Position-offset)/zoom;TargetClicked?.Invoke(new Vector2(Mathf.Round(p.X/2)*2,Mathf.Round(p.Y/2)*2));
        }
    }
    public override void _Draw()
    {
        DrawRect(new Rect2(Vector2.Zero,Size),C("262c25"));
        if(World==null)return;
        if(Mode=="battle"&&Battle!=null){DrawBattle();return;}
        if(Mode=="district"&&District!=null){DrawDistrict();return;}
        var towns=World["settlements"].ToArray();var pos=towns.ToDictionary(t=>(string)t["id"],P);
        float minX=pos.Values.Min(p=>p.X)-12,maxX=pos.Values.Max(p=>p.X)+12,minY=pos.Values.Min(p=>p.Y)-12,maxY=pos.Values.Max(p=>p.Y)+12;Fit(maxX-minX,maxY-minY,minX,minY);
        Block(Rect(minX,minY,maxX-minX,maxY-minY),"414c37");
        foreach(var r in World["roads"])DrawLine(At(pos[(string)r["a"]]),At(pos[(string)r["b"]]),C("a29470"),2,true);
        foreach(var t in towns){
            var p=At(P(t));bool hero=(string)t["id"]==(string)World["hero"]["location"];bool capital=(string)t["type"]=="столица";float r=capital?7:4;
            DrawCircle(p,r+2,C("24271f"));DrawCircle(p,r,hero?C("f3d392"):capital?C("bea36f"):C("adbb87"));
            TextAt(p+new Vector2(9,-4),(string)t["name"],12,hero?C("f3d392"):C("e6dec4"));
        }
    }
    void DrawDistrict()
    {
        float w=(float)District["width"],h=(float)District["height"];Fit(w,h);
        Block(Rect(0,0,w,h),"626c4b");
        bool inside=World["hero"]["room"] is JObject;
        if(!inside){
            for(int y=64;y<h;y+=70)Block(Rect(0,y-7,w,14),"a09170");
            for(int x=6;x<w;x+=78)Block(Rect(x-5,0,10,h),"948569");
            foreach(var b in District["buildings"]){
                var r=Rect((float)b["x"],(float)b["y"],(float)b["w"],(float)b["h"]);
                Block(new Rect2(r.Position+new Vector2(2,3),r.Size),"353b2b");
                bool vacant=(int?)b["stage"]==0;bool stone=new[]{"castle","church","mint","court","jail","treasury"}.Contains((string)b["type"]);
                Block(r,vacant?"777c50":stone?"969583":"987d58");
                if(!vacant){
                    Block(new Rect2(r.Position,r.Size*new Vector2(1,.75f)),stone?"525e5d":"785342");
                    DrawLine(r.Position+new Vector2(3,r.Size.Y*.38f),r.Position+new Vector2(r.Size.X-3,r.Size.Y*.38f),C("b0a38b"),1);
                    Block(new Rect2(r.Position+new Vector2(r.Size.X*.42f,r.Size.Y*.78f),r.Size*new Vector2(.16f,.22f)),"443326");
                }
                if(zoom>=1.1f)TextAt(r.Position+new Vector2(3,14),(string)b["label"],10);
            }
            foreach(var p in Residents??new JArray())Actor(At(P(p)),6,3,0,Math.Max(12,zoom*15));
        }else{
            foreach(var s in District["stations"]??new JArray()){
                var p=At(P(s["approach"]));DrawCircle(p,6,C("c6b58c"));TextAt(p+new Vector2(10,0),(string)s["label"],12);
            }
        }
        var hero=World["hero"];var hp=VisualHero??P(inside?hero["room"]:hero["scene"]);
        Actor(At(hp),0,3,VisualHero.HasValue?1+(int)(Time.GetTicksMsec()/100%4):0,Math.Max(24,zoom*32));
    }
    static int Dir(float a){float x=Mathf.Cos(a),y=Mathf.Sin(a);return Math.Abs(x)>=Math.Abs(y)?(x>=0?0:1):(y>=0?3:2);}
    void Actor(Vector2 p,int kind,int dir,int phase,float size)
    {
        if(atlas==null){DrawCircle(p,5,C("d4b68a"));return;}
        int n=Math.Clamp(kind*32+dir*8+phase,0,287);
        DrawTextureRectRegion(atlas,new Rect2(p-new Vector2(size/2,size*.625f),new Vector2(size,size)),new Rect2(n%18*64,n/18*64,64,64));
    }
    void DrawBattle()
    {
        var hero=Battle["hero"];var enemy=Battle["enemy"];
        zoom=Math.Max(1f,Math.Min(Size.X/240,Size.Y/180));offset=Size/2-P(hero)*zoom;
        if(stages.TryGetValue((int)Battle["stage"],out var stage)&&stage!=null)DrawTextureRect(stage,Rect(-300,-300,900,800),false);
        var kind=Array.IndexOf(new[]{0,1,3,5,6,7},(int)hero["weapon"]);if(kind<0)kind=4;
        int phase=(float)Battle["dodgeTime"]>0?7:(float)Battle["attackWind"]>0?5:(float)Battle["cool"]>.25f?6:HeroMoving?1+(int)(Time.GetTicksMsec()/100%4):0;
        int foe=(string)enemy["type"]=="scout"?7:(string)enemy["type"]=="knight"?8:6;
        var angle=(P(hero)-P(enemy)).Angle();
        Action h=()=>Actor(At(P(hero)),kind,Dir((float)Battle["facing"]),phase,64*zoom);
        Action e=()=>{if((int)enemy["hp"]>0)Actor(At(P(enemy)),foe,Dir(angle),(float)enemy["wind"]>0?5:EnemyMoving?1+(int)(Time.GetTicksMsec()/100%4):0,64*zoom);};
        if(P(hero).Y>P(enemy).Y){e();h();}else{h();e();}
        TextAt(new Vector2(12,24),"HP "+hero["hp"]+"   |   "+enemy["hp"]+" / "+enemy["max"],18);
    }
}
