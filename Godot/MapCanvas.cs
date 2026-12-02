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
    public int DistrictArtCount=>districtArt?.Count??0;
    public int DetailedBuildingCount=>districtArt?.DetailedBuildings??0;
    public int AnimatedResidentCount=>districtArt?.AnimatedResidents??0;
    public int SmokeSourceCount=>smoke.Count;
    public int MarketStallCount=>scenery.Count(p=>p.Kind.StartsWith("stall"));
    public RenderPoint[] ResidentPositions()=>residentLoops.Select(l=>ResidentAt(l).Position).ToArray();
    System.Collections.Generic.IReadOnlyList<MarketAssignment> assignments=Array.Empty<MarketAssignment>();
    readonly System.Collections.Generic.Dictionary<string,ResidentJourney> journeys=new();
    double journeyStart;
    public int AssignedVendors=>assignments.Count;
    public int CommutingResidents=>journeys.Count;
    ResidentPose ResidentAt(ResidentLoop loop)
    {
        if(journeys.TryGetValue(loop.Resident.Id,out var journey)){
            double elapsed=districtTime-journeyStart;
            if(elapsed<=DistrictCommute.Duration(journey))return DistrictCommute.Sample(journey,elapsed);
            return DistrictLife.Sample(loop,elapsed-DistrictCommute.Duration(journey)-loop.Offset);
        }
        return DistrictLife.Sample(loop,districtTime);
    }
    System.Collections.Generic.IReadOnlyList<SmokeSource> smoke=Array.Empty<SmokeSource>();
    public Vector2? VisualHero { get; private set; }
    bool heroMoving,enemyMoving;
    public Action<Vector2> TargetClicked;
    public Func<string,bool> MarketClicked;
    public Func<string,bool> ResidentClicked;
    public string SelectedResidentId {get;set;}="";
    Vector2 offset;
    float zoom=1;
    bool districtOverview=false;
    int districtFacing=3;
    public void ToggleDistrictOverview(){if(mode==ViewMode.District&&district!=null&&!district.Indoor){districtOverview=!districtOverview;QueueRedraw();}}
    public bool DistrictOverview=>districtOverview;
    Texture2D atlas;
    DistrictArt districtArt;
    InteriorArt interiorArt;
    public int InteriorArtCount=>interiorArt?.Count??0;
    System.Collections.Generic.IReadOnlyList<RoomOccupant> roomOccupants=Array.Empty<RoomOccupant>();
    public int RoomOccupantCount=>roomOccupants.Count;
    public int RoomWorkingCount=>roomOccupants.Count(o=>o.Work!="idle");
    System.Collections.Generic.IReadOnlyList<DistrictProp> scenery=Array.Empty<DistrictProp>();
    System.Collections.Generic.IReadOnlyList<ResidentLoop> residentLoops=Array.Empty<ResidentLoop>();
    double districtTime,redrawClock;
    public int MovingResidents=>residentLoops.Count(l=>l.End!=l.Resident.Position);
    public void AdvanceDistrictAnimation(double delta)
    {
        if(mode!=ViewMode.District||district==null||delta<=0||!double.IsFinite(delta))return;
        districtTime+=delta;redrawClock+=delta;
        if(redrawClock>=1.0/20){redrawClock%=1.0/20;QueueRedraw();}
    }
    readonly System.Collections.Generic.Dictionary<int,Texture2D> stages=new();
    static Vector2 P(RenderPoint p)=>new(p.X,p.Y);
    public void ShowMap(MapFrame value)
    {
        map=value??throw new ArgumentNullException(nameof(value));district=null;battle=null;mode=ViewMode.Map;VisualHero=null;roomOccupants=Array.Empty<RoomOccupant>();
        QueueRedraw();
    }
    public void ShowDistrict(DistrictFrame value)
    {
        if(value==null)throw new ArgumentNullException(nameof(value));
        bool same=mode==ViewMode.District&&district!=null&&!district.Indoor&&!value.Indoor&&district.ArtSeed==value.ArtSeed;
        bool changed=same&&district.Phase!=value.Phase;
        var old=changed?residentLoops.ToDictionary(l=>l.Resident.Id,l=>ResidentAt(l).Position):null;
        bool keep=same&&!changed&&district.Residents.SequenceEqual(value.Residents)&&district.Buildings.SequenceEqual(value.Buildings);
        district=value;map=null;battle=null;mode=ViewMode.District;VisualHero=null;
        roomOccupants=InteriorScene.Occupants(district);
        if(!keep){
            scenery=DistrictScenery.Plan(district);assignments=DistrictCommute.Assign(district,scenery);
            var stands=assignments.ToDictionary(a=>a.ResidentId,a=>a.Stand);
            var display=district with {Residents=district.Residents.Select(r=>stands.TryGetValue(r.Id,out var stand)?r with {Position=stand,Activity="stall"}:r).ToArray()};
            residentLoops=DistrictLife.Plan(display,scenery).Select(l=>stands.ContainsKey(l.Resident.Id)?l with {End=l.Resident.Position}:l).ToArray();
            smoke=DistrictAtmosphere.Plan(district);journeys.Clear();journeyStart=districtTime;
            if(old!=null)foreach(var loop in residentLoops){
                if(!old.TryGetValue(loop.Resident.Id,out var origin))continue;
                var target=loop.Resident.Position;
                var path=DistrictCommute.Route(district,scenery,origin,target);
                if(path!=null&&path.Count>1)journeys.Add(loop.Resident.Id,new(loop.Resident.Id,path,loop.Resident.Job=="guard"?18:14));
            }
        }
        QueueRedraw();
    }
    public void ShowBattle(BattleFrame value,bool heroMoves=false,bool enemyMoves=false)
    {
        battle=value??throw new ArgumentNullException(nameof(value));map=null;district=null;mode=ViewMode.Battle;VisualHero=null;roomOccupants=Array.Empty<RoomOccupant>();
        heroMoving=heroMoves;enemyMoving=enemyMoves;QueueRedraw();
    }
    public void SetRoutePoint(Vector2? value)
    {
        if(mode!=ViewMode.District)throw new InvalidOperationException("Route outside district");
        if(value.HasValue&&VisualHero.HasValue&&value.Value!=VisualHero.Value)districtFacing=Dir((value.Value-VisualHero.Value).Angle());
        VisualHero=value;QueueRedraw();
    }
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
        districtArt=new DistrictArt();interiorArt=new InteriorArt();
        atlas=GD.Load<Texture2D>("res://Content/LegacyArt/actors.png");
        for(int i=1;i<=4;i++)stages[i]=GD.Load<Texture2D>("res://Content/LegacyArt/stage"+i+".png");
    }
    Rect2 ResidentHitbox(ResidentLoop loop)=>ResidentHitbox(loop.Resident,ResidentAt(loop).Position);
    Rect2 ResidentHitbox(ResidentFrame resident,RenderPoint position)
    {
        var feet=At(P(position));
        float height=Math.Max(12,(resident.Job=="child"?13:18)*zoom);
        return new Rect2(feet-new Vector2(height*.34f,height*.875f),new Vector2(height*.68f,height));
    }
    public bool TryResidentPoint(Vector2 point,out string id)
    {
        id=null;
        if(mode!=ViewMode.District||district==null)return false;
        if(district.Indoor){foreach(var o in roomOccupants.OrderByDescending(o=>o.Stand.Y))if(ResidentHitbox(o.Resident,o.Stand).HasPoint(point)){id=o.Resident.Id;return true;}return false;}
        foreach(var loop in residentLoops.OrderByDescending(l=>ResidentAt(l).Position.Y)){
            if(!ResidentHitbox(loop).HasPoint(point))continue;
            var feet=ResidentAt(loop).Position;
            // Do not select actors occluded by a nearer facade.
            if(district.Buildings.Any(b=>b.Position.Y+b.Height>feet.Y&&Rect(b.Position.X,b.Position.Y,b.Width,b.Height).HasPoint(point)))continue;
            id=loop.Resident.Id;return true;
        }
        return false;
    }
    public Vector2? FirstResidentPoint()
    {
        if(mode!=ViewMode.District||district==null)return null;
        if(district.Indoor){foreach(var o in roomOccupants){var point=ResidentHitbox(o.Resident,o.Stand).GetCenter();if(new Rect2(Vector2.Zero,Size).HasPoint(point))return point;}return null;}
        foreach(var loop in residentLoops){
            var p=ResidentHitbox(loop).GetCenter();
            if(new Rect2(Vector2.Zero,Size).HasPoint(p)&&TryResidentPoint(p,out _)&&!TryMarketPoint(p,out _))return p;
        }
        return null;
    }
    public bool TryMarketPoint(Vector2 screenPoint,out string kind)
    {
        kind=null;
        if(mode!=ViewMode.District||district==null||district.Indoor)return false;
        foreach(var prop in scenery.Where(p=>p.Kind.StartsWith("stall")).OrderByDescending(p=>p.Position.Y))
            if(districtArt.PropBounds(prop,At(P(prop.Position)),zoom).HasPoint(screenPoint)){kind=prop.Kind;return true;}
        return false;
    }
    public Vector2? FirstMarketPoint()
    {
        if(mode!=ViewMode.District||district==null||district.Indoor)return null;
        var prop=scenery.FirstOrDefault(p=>p.Kind.StartsWith("stall"));
        return prop==null?null:districtArt.PropBounds(prop,At(P(prop.Position)),zoom).GetCenter();
    }
    public override void _GuiInput(InputEvent e)
    {
        if(e is InputEventMouseButton m&&m.Pressed&&m.ButtonIndex==MouseButton.Left&&mode==ViewMode.District&&district!=null)
        {
            var raw=(m.Position-offset)/zoom;
            if(raw.X<0||raw.Y<0||raw.X>=district.Width||raw.Y>=district.Height)return;
            if(TryMarketPoint(m.Position,out var kind)&&MarketClicked?.Invoke(kind)==true){AcceptEvent();return;}
            if(TryResidentPoint(m.Position,out var id)&&ResidentClicked?.Invoke(id)==true){AcceptEvent();return;}
            var p=district.Indoor?InteriorArt.Resolve(district,raw):DistrictArt.ResolveTarget(district,raw);TargetClicked?.Invoke(new Vector2(Mathf.Round(p.X/2)*2,Mathf.Round(p.Y/2)*2));
        }
    }
    void DrawRoomWorker(RoomOccupant o)
    {
        var feet=At(P(o.Stand));
        districtArt.DrawResident(this,o.Resident,new ResidentPose(o.Stand,o.Direction,false,0),feet,zoom);
        if(o.Work!="idle"){
            float motion=InteriorScene.WorkMotion(o,districtTime),sign=o.Direction==1?-1:1;
            var hand=feet+new Vector2(sign*4,-8)*zoom;
            var end=hand+new Vector2(sign*(3+motion*2),-2-motion*3)*zoom;
            DrawLine(hand,end,C("b59a72"),Math.Max(1,zoom),false);
            if(o.Work=="hammer"){DrawLine(end-new Vector2(2,0)*zoom,end+new Vector2(2,0)*zoom,C("858c80"),Math.Max(1,zoom*1.5f));}
            else DrawRect(new Rect2(end-new Vector2(1,1)*zoom,new Vector2(3,2)*zoom),C("c3b28e"));
        }
        if(o.Resident.Id==SelectedResidentId)DrawArc(feet,Math.Max(3,zoom*4),0,Mathf.Tau,18,C("d4bd87"),Math.Max(1,zoom*.5f),true);
    }
    public override void _Draw()
    {
        DrawRect(new Rect2(Vector2.Zero,Size),C("262c25"));
        if(mode==ViewMode.Battle&&battle!=null){DrawBattle();return;}
        if(mode==ViewMode.District&&district!=null){DrawDistrict();return;}
        if(map==null)return;
        var towns=map.Towns;var pos=towns.ToDictionary(t=>t.Id,t=>P(t.Position));
        float minX=pos.Values.Min(p=>p.X)-12,maxX=pos.Values.Max(p=>p.X)+12,minY=pos.Values.Min(p=>p.Y)-12,maxY=pos.Values.Max(p=>p.Y)+12;Fit(maxX-minX,maxY-minY,minX,minY);
        Block(Rect(minX,minY,maxX-minX,maxY-minY),"414c37");
        foreach(var r in map.Roads)DrawLine(At(pos[r.A]),At(pos[r.B]),C("a29470"),2,true);
        foreach(var t in towns){
            var p=At(P(t.Position));bool hero=t.Id==map.HeroLocation;bool capital=t.Type=="столица";float r=capital?7:4;
            DrawCircle(p,r+2,C("24271f"));DrawCircle(p,r,hero?C("f3d392"):capital?C("bea36f"):C("adbb87"));
            TextAt(p+new Vector2(9,-4),t.Name,12,hero?C("f3d392"):C("e6dec4"));
        }
    }
    void DrawDistrict()
    {
        float w=district.Width,h=district.Height;
        if(Size.X<=0||Size.Y<=0)return;
        if(district.Indoor)Fit(w,h);
        else{
            var focus=VisualHero??P(district.Hero);
            var cam=DistrictCamera.Calculate(Size.X,Size.Y,w,h,new RenderPoint(focus.X,focus.Y),districtOverview);
            zoom=cam.Scale;offset=P(cam.Offset);
        }
        if(!district.Indoor){
            districtArt.DrawSurface(this,Rect(0,0,w,h),zoom,w,h,district.Roads);
            var light=DistrictScenery.Light(district.Phase);
            var hp=VisualHero??P(district.Hero);
            foreach(var b in district.Buildings.Where(b=>b.Stage!=0&&b.Stage!=1&&b.Type!="plot"&&b.Type!="farm"))
                districtArt.DrawShadow(this,Rect(b.Position.X,b.Position.Y,b.Width,b.Height),light,zoom);
            // Common depth ordering prevents actors behind facades from always being painted on top.
            var layers=new System.Collections.Generic.List<(float Depth,Action Draw)>();
            foreach(var b in district.Buildings)
                layers.Add((b.Position.Y+b.Height,()=>districtArt.DrawBuilding(this,b,Rect(b.Position.X,b.Position.Y,b.Width,b.Height))));
            foreach(var prop in scenery)
                layers.Add((prop.Position.Y,()=>districtArt.DrawProp(this,prop,At(P(prop.Position)),zoom,district.Phase)));
            foreach(var loop in residentLoops){
                var person=loop.Resident;var pose=ResidentAt(loop);
                layers.Add((pose.Position.Y,()=>{
                    if(person.Job=="guard")Actor(At(P(pose.Position)),6,pose.Direction,pose.Frame,Math.Max(12,zoom*18));
                    else districtArt.DrawResident(this,person,pose,At(P(pose.Position)),zoom);
                }));
            }
            layers.Add((hp.Y,()=>Actor(At(hp),district.HeroActor,districtFacing,VisualHero.HasValue?1+(int)(Time.GetTicksMsec()/100%4):0,Math.Max(24,zoom*24))));
            foreach(var layer in layers.OrderBy(l=>l.Depth))layer.Draw();
            foreach(var source in smoke)
                for(int i=0;i<DistrictAtmosphere.ParticlesPerSource;i++){
                    var particle=DistrictAtmosphere.Sample(source,i,districtTime);
                    DrawCircle(At(P(particle.Position)),particle.Radius*zoom,new Color(.61f,.64f,.58f,particle.Alpha));
                }
            DrawRect(new Rect2(Vector2.Zero,Size),new Color(light.Red,light.Green,light.Blue,light.Alpha));
            foreach(var b in district.Buildings.Where(b=>b.Stage==3&&new[]{"inn","hall","elder","church","market","guild"}.Contains(b.Type)))
                districtArt.DrawLamp(this,At(P(b.Position)+new Vector2(30,37)),zoom,light.LampAlpha);
            var selected=residentLoops.FirstOrDefault(l=>l.Resident.Id==SelectedResidentId);
            if(selected!=null){
                var pos=At(P(ResidentAt(selected).Position));
                DrawArc(pos,Math.Max(3,zoom*4),0,Mathf.Tau,18,C("d4bd87"),Math.Max(1,zoom*.5f),true);
                var name=selected.Resident.Name??"";
                if(name.Length>0){
                    float width=ThemeDB.FallbackFont.GetStringSize(name,HorizontalAlignment.Left,-1,12).X;
                    var label=new Vector2(Mathf.Clamp(pos.X-width/2,4,Math.Max(4,Size.X-width-4)),Mathf.Clamp(pos.Y-zoom*20,15,Size.Y-4));
                    DrawRect(new Rect2(label-new Vector2(4,13),new Vector2(width+8,17)),C("272d24"));TextAt(label,name,12,C("e0d4b8"));
                }
            }
            // A small neutral ground marker identifies the hero in a dense scene.
            DrawArc(At(hp)+new Vector2(0,zoom*2),zoom*3,0,Mathf.Tau,16,new Color(.86f,.77f,.56f,.76f),Math.Max(1,zoom*.45f),true);
            // Labels are contextual instead of covering every roof.
            var focus=VisualHero??P(district.Hero);
            var nearest=district.Buildings.OrderBy(b=>DistrictArt.Entrance(b).DistanceSquaredTo(focus)).FirstOrDefault();
            if(nearest!=null&&zoom>=.85f&&DistrictArt.Entrance(nearest).DistanceTo(focus)<=24){
                var r=Rect(nearest.Position.X,nearest.Position.Y,nearest.Width,nearest.Height);
                var label=nearest.Label??"";
                var font=ThemeDB.FallbackFont;int size=12;
                float width=font.GetStringSize(label,HorizontalAlignment.Left,-1,size).X;
                var pos=new Vector2(Mathf.Clamp(r.Position.X+(r.Size.X-width)/2,4,Math.Max(4,Size.X-width-4)),Mathf.Clamp(r.Position.Y-4,14,Size.Y-4));
                DrawRect(new Rect2(pos-new Vector2(4,13),new Vector2(width+8,17)),C("272d24"));
                TextAt(pos,label,size,C("e0d4b8"));
            }
        }else{
            var hp=VisualHero??P(district.Hero);
            interiorArt.Draw(this,district,offset,zoom,hp,districtTime,()=>{
                foreach(var occupant in roomOccupants.Where(o=>o.Stand.Y<=hp.Y))DrawRoomWorker(occupant);
                Actor(At(hp),district.HeroActor,districtFacing,VisualHero.HasValue?1+(int)(Time.GetTicksMsec()/100%4):0,Math.Max(24,zoom*24));
                foreach(var occupant in roomOccupants.Where(o=>o.Stand.Y>hp.Y))DrawRoomWorker(occupant);
            });
        }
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
