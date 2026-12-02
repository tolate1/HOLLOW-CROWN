using Godot;
using System;
using System.Linq;
using HollowCrown.Client;

public partial class MapCanvas : Control
{
    MapFrame map;
    DistrictFrame district;
    BattleFrame battle;
    ViewMode mode=ViewMode.Map;
    public ViewMode DisplayMode=>mode;
    public Vector2? VisualHero { get; private set; }
    bool heroMoving,enemyMoving;
    public Action<Vector2> TargetClicked;
    Vector2 offset;
    float zoom=1;
    bool districtDetail;
    public bool DistrictDetail=>districtDetail;
    public float ViewScale=>zoom;
    public Action DetailChanged;
    public void SetDistrictDetail(bool enabled)
    {
        if(mode!=ViewMode.District||district==null||district.Indoor)return;
        if(districtDetail==enabled)return;districtDetail=enabled;UpdateDistrictCamera();QueueRedraw();DetailChanged?.Invoke();
    }
    Texture2D atlas;
    readonly System.Collections.Generic.Dictionary<int,Texture2D> stages=new();
    static Vector2 P(RenderPoint p)=>new(p.X,p.Y);
    public void ShowMap(MapFrame value)
    {
        districtDetail=false;map=value??throw new ArgumentNullException(nameof(value));district=null;battle=null;mode=ViewMode.Map;VisualHero=null;
        QueueRedraw();
    }
    public void ShowDistrict(DistrictFrame value)
    {
        if(district==null||district.Indoor!=value.Indoor||district.SettlementId!=value.SettlementId)districtDetail=false;
        district=value??throw new ArgumentNullException(nameof(value));map=null;battle=null;mode=ViewMode.District;VisualHero=null;
        QueueRedraw();
    }
    public void ShowBattle(BattleFrame value,bool heroMoves=false,bool enemyMoves=false)
    {
        districtDetail=false;battle=value??throw new ArgumentNullException(nameof(value));map=null;district=null;mode=ViewMode.Battle;VisualHero=null;
        heroMoving=heroMoves;enemyMoving=enemyMoves;QueueRedraw();
    }
    public void SetRoutePoint(Vector2? value)
    {
        if(mode!=ViewMode.District)throw new InvalidOperationException("Route outside district");
        VisualHero=value;QueueRedraw();
    }
    static Color C(string hex)=>new Color(hex);
    Vector2 At(Vector2 p)=>offset+p*zoom;
    internal Vector2 WorldToCanvas(Vector2 p)=>At(p);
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
        if(e is InputEventMouseButton wheel&&wheel.Pressed&&mode==ViewMode.District&&district!=null&&!district.Indoor&&(wheel.ButtonIndex==MouseButton.WheelUp||wheel.ButtonIndex==MouseButton.WheelDown))
        {SetDistrictDetail(wheel.ButtonIndex==MouseButton.WheelUp);AcceptEvent();return;}
        if(e is InputEventMouseButton m&&m.Pressed&&m.ButtonIndex==MouseButton.Left&&mode==ViewMode.District&&district!=null)
        {
            UpdateDistrictCamera();var p=(m.Position-offset)/zoom;
            var target=RenderProjection.ResolveTarget(district,new RenderPoint(p.X,p.Y));TargetClicked?.Invoke(P(target));
        }
    }
    public override void _Draw()
    {
        DrawRect(new Rect2(Vector2.Zero,Size),C("262c25"));
        if(mode==ViewMode.Battle&&battle!=null){DrawBattle();return;}
        if(mode==ViewMode.District&&district!=null){DrawDistrict();return;}
        if(map==null)return;
        var towns=map.Towns;var pos=towns.ToDictionary(t=>t.Id,t=>P(t.Position));
        float minX=pos.Values.Min(p=>p.X)-12,maxX=pos.Values.Max(p=>p.X)+12,minY=pos.Values.Min(p=>p.Y)-12,maxY=pos.Values.Max(p=>p.Y)+12;Fit(maxX-minX,maxY-minY,minX,minY);
        DrawChart(towns,pos,minX,minY,maxX,maxY);
    }
    void UpdateDistrictCamera()
    {
        if(district.Indoor){Fit(district.Width,district.Height);return;}
        Fit(district.Width+12,district.Height+38,-6,-32);
        if(!districtDetail)return;
        zoom*=2.35f;
        var center=VisualHero??P(district.Hero);
        float ClampAxis(float wanted,float view,float lo,float hi)
        {
            float min=view-hi*zoom,max=-lo*zoom;
            return min<=max?Math.Clamp(wanted,min,max):(min+max)/2;
        }
        offset=new Vector2(ClampAxis(Size.X/2-center.X*zoom,Size.X,-24,district.Width+24),ClampAxis(Size.Y/2-center.Y*zoom,Size.Y,-42,district.Height+24));
    }
    void DrawDistrict()
    {
        UpdateDistrictCamera();DrawSettlement();
    }
    static int Dir(float a){float x=Mathf.Cos(a),y=Mathf.Sin(a);return Math.Abs(x)>=Math.Abs(y)?(x>=0?0:1):(y>=0?3:2);}
    void Actor(Vector2 p,int kind,int dir,int phase,float size,Color? tint=null)
    {
        if(atlas==null){DrawCircle(p,5,C("d4b68a"));return;}
        int n=Math.Clamp(kind*32+dir*8+phase,0,287);
        DrawTextureRectRegion(atlas,new Rect2(p-new Vector2(size/2,size*.625f),new Vector2(size,size)),new Rect2(n%18*64,n/18*64,64,64),tint??Colors.White);
    }
    void DrawBattle()
    {
        var hero=battle.Hero;var enemy=battle.Enemy;
        var hp=P(hero.Position);var ep=P(enemy.Position);
        zoom=Math.Max(1f,Math.Min(Size.X/240,Size.Y/180));offset=Size/2-hp*zoom;
        if(stages.TryGetValue(battle.Stage,out var stage)&&stage!=null)DrawTextureRect(stage,Rect(-300,-300,900,800),false);
        var kind=Array.IndexOf(new[]{0,1,3,5,6,7},hero.Weapon);if(kind<0)kind=4;
        int phase=battle.DodgeTime>0?7:battle.AttackWind>0?5:battle.Cool>.25f?6:heroMoving?1+(int)(Time.GetTicksMsec()/100%4):0;
        int foe=enemy.Type=="scout"?7:enemy.Type=="knight"?8:6;
        var angle=(hp-ep).Angle();
        Action h=()=>Actor(At(hp),kind,Dir(battle.Facing),phase,64*zoom);
        Action e=()=>{if(enemy.Hp>0)Actor(At(ep),foe,Dir(angle),enemy.Wind>0?5:enemyMoving?1+(int)(Time.GetTicksMsec()/100%4):0,64*zoom);};
        if(hp.Y>ep.Y){e();h();}else{h();e();}
        TextAt(new Vector2(12,24),"HP "+hero.Hp+"   |   "+enemy.Hp+" / "+enemy.Max,18);
    }
}
