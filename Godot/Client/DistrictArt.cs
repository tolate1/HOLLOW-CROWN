using Godot;
using System;
using System.Collections.Generic;
using System.Linq;

namespace HollowCrown.Client
{
    // World footprints and collision geometry are owned by the kernel, never by art.
    public sealed class DistrictArt
    {
        readonly Dictionary<string,Texture2D> textures=new();
        public const string Revision="district-art-12";
        static readonly string[] Names={"grass","road","plot","farm","house","inn","guild","market","forge","hall","church","castle","utility","treasury","court","jail","sanitation","warehouse","library","academy","credit","elder","bakery","construction1","construction2","grass1","grass2","grass3","citizen","laborer","artisan","cleric","merchant","child","tree","shrub","barrel","crate","stones","stall_food","stall_cloth","stall_goods","stall_closed","plaza"};
        public DistrictArt()
        {
            foreach(var name in Names.Concat(CharacterVisual.Roles.Select(r=>"char_"+r)))
            {
                var texture=GD.Load<Texture2D>("res://Art/District/"+name+".svg");
                if(texture==null)throw new InvalidOperationException("District art missing: "+name);
                textures.Add(name,texture);
            }
        }
        public int Count=>textures.Count;
        public int AnimatedResidents=>CharacterVisual.Roles.Count(n=>textures["char_"+n].GetWidth()==CharacterVisual.CellWidth*CharacterVisual.Columns&&textures["char_"+n].GetHeight()==CharacterVisual.CellHeight*CharacterVisual.Directions);
        public int DetailedBuildings=>new[]{"treasury","hall","church","market","guild","library","house","inn","forge","castle"}.Count(n=>textures[n].GetWidth()==116&&textures[n].GetHeight()==92);
        public static string Family(BuildingFrame b)
        {
            if(b.Stage==0||b.Type=="plot")return "plot";
            if(b.Stage==1)return "construction1";
            if(b.Stage==2)return "construction2";
            return b.Type switch
            {
                "farm"=>"farm","house"=>"house","inn"=>"inn","guild"=>"guild","library"=>"library","academy"=>"academy",
                "market"=>"market","bakery"=>"bakery","forge"=>"forge","hall"=>"hall","elder"=>"elder",
                "church"=>"church","castle"=>"castle","court"=>"court","jail"=>"jail","treasury" or "mint"=>"treasury","credit"=>"credit","warehouse"=>"warehouse","sanitation"=>"sanitation",
                _=>"house"
            };
        }
        public static Vector2 Entrance(BuildingFrame b)=>new(b.Position.X+28,b.Position.Y+52);
        public static Vector2 ResolveTarget(DistrictFrame frame,Vector2 point)
        {
            if(frame.Indoor)return point;
            foreach(var b in frame.Buildings)
                if(new Rect2(b.Position.X,b.Position.Y,b.Width,b.Height).HasPoint(point))return Entrance(b);
            return point;
        }
        public Rect2 PropBounds(DistrictProp prop,Vector2 feet,float scale)
        {
            var t=textures[prop.Kind];float width=prop.Radius*2*scale,height=width*t.GetHeight()/t.GetWidth();
            return new Rect2(feet-new Vector2(width/2,height*.91f),new Vector2(width,height));
        }
        public void DrawProp(CanvasItem canvas,DistrictProp prop,Vector2 feet,float scale,int phase)
        {
            var key=phase==3&&prop.Kind.StartsWith("stall")?"stall_closed":prop.Kind;
            canvas.DrawTextureRect(textures[key],PropBounds(prop,feet,scale),false);
        }
        public void DrawShadow(CanvasItem canvas,Rect2 rect,DistrictLight light,float scale)
        {
            var color=new Color(.10f,.13f,.09f,light.ShadowAlpha);
            var d=new Vector2(light.ShadowX,light.ShadowY)*scale;
            var a=rect.Position+new Vector2(rect.Size.X*.12f,rect.Size.Y*.24f);
            var b=rect.End-new Vector2(rect.Size.X*.08f,rect.Size.Y*.06f);
            canvas.DrawColoredPolygon(new[]{a,new Vector2(b.X,a.Y),new Vector2(b.X,a.Y)+d,b+d,new Vector2(a.X,b.Y)+d,new Vector2(a.X,b.Y)},color);
        }
        public void DrawLamp(CanvasItem canvas,Vector2 pos,float scale,float alpha)
        {
            if(alpha<=0)return;
            // Small warm additive-looking halo; restrained alpha, no full-screen bloom.
            for(int i=12;i>=1;i--)canvas.DrawCircle(pos,i*1.35f*scale,new Color(.93f,.68f,.34f,alpha*(.009f+.012f*(1-i/12f))));
            canvas.DrawCircle(pos,Math.Max(1,1.3f*scale),new Color(.97f,.78f,.43f,alpha));
        }
        public void DrawBuilding(CanvasItem canvas,BuildingFrame building,Rect2 target)
        {
            canvas.DrawTextureRect(textures[Family(building)],target,false);
        }
        public static Rect2 ResidentBounds(ResidentFrame person,Vector2 feet,float scale)
        {
            float height=CharacterVisual.Height(person.Job)*scale;
            var size=new Vector2(height*40/56,height);
            return new Rect2(feet-new Vector2(size.X/2,height*50/56),size);
        }
        void DrawCharacter(CanvasItem canvas,string sheet,Rect2 target,int dir,int frame)
        {
            var source=new Rect2(Math.Clamp(frame,0,12)*40,Math.Clamp(dir,0,3)*56,40,56);
            canvas.DrawTextureRectRegion(textures["char_"+sheet],target,source);
        }
        public void DrawAuditSample(CanvasItem canvas,string role,Rect2 target,int dir,int frame)
        {
            if(Array.IndexOf(CharacterVisual.Roles,role)<0)throw new ArgumentException("Unknown character sheet",nameof(role));
            DrawCharacter(canvas,role,target,dir,frame);
        }
        public void DrawResident(CanvasItem canvas,ResidentFrame person,ResidentPose pose,Vector2 feet,float scale)
        {
            DrawCharacter(canvas,CharacterVisual.Sheet(person),ResidentBounds(person,feet,scale),pose.Direction,pose.Frame);
        }
        public void DrawHero(CanvasItem canvas,Vector2 feet,int actor,int dir,int frame,float scale)
        {
            var person=new ResidentFrame(default,"hero","hero");
            DrawCharacter(canvas,"hero",ResidentBounds(person,feet,scale),dir,frame);
            if(actor==4)return;
            // Equipped gear follows the existing projection; these are cosmetic carried silhouettes.
            float sign=dir==1?-1:1;
            var hand=feet+new Vector2(sign*(dir<2?2:4),-6)*scale;
            float length=actor switch {0=>7,1=>10,2=>4,3=>14,5=>8,_=>6};
            var tip=hand+new Vector2(sign*length*.25f,-length)*scale;
            var grip=hand+new Vector2(-sign,2)*scale;
            if(actor is 3 or 5){
                canvas.DrawLine(grip,tip,new Color("8c6b47"),Math.Max(1,scale*1.35f));
                if(actor==5){
                    var e=tip+new Vector2(sign*3.5f,1.5f)*scale;
                    canvas.DrawColoredPolygon(new[]{tip+new Vector2(0,-1.5f)*scale,e+new Vector2(0,-1.5f)*scale,e+new Vector2(0,1.5f)*scale,tip+new Vector2(0,2.0f)*scale},new Color("a0a9a0"));
                }
            }else{
                canvas.DrawLine(grip,hand,new Color("5e4d38"),Math.Max(1,scale*1.5f));
                canvas.DrawLine(hand,tip,new Color(actor==0?"898d81":"b0b9ad"),Math.Max(1,scale));
                canvas.DrawLine(hand-new Vector2(1.7f,0)*scale,hand+new Vector2(1.7f,0)*scale,new Color("9b8054"),Math.Max(1,scale));
            }
        }
        void Tile(CanvasItem canvas,string key,Rect2 area,float zoom)
        {
            float cell=32*zoom;
            for(float y=0;y<area.Size.Y;y+=cell)
            for(float x=0;x<area.Size.X;x+=cell)
            {
                float w=Math.Min(cell,area.Size.X-x),h=Math.Min(cell,area.Size.Y-y);
                uint ix=(uint)Math.Round(x/cell),iy=(uint)Math.Round(y/cell);
                uint hash=unchecked((ix*73856093u)^(iy*19349663u));hash^=hash>>13;
                int variant=(int)(hash&3);
                var t=textures[key=="grass"&&variant!=0?"grass"+variant:key];
                canvas.DrawTextureRectRegion(t,new Rect2(area.Position+new Vector2(x,y),new Vector2(w,h)),new Rect2(0,0,w/zoom,h/zoom));
            }
        }
        public void DrawSurface(CanvasItem canvas,Rect2 area,float zoom,float width,float height,IReadOnlyList<DistrictRoad> roads)
        {
            Tile(canvas,"grass",area,zoom);
            Rect2 R(float x,float y,float w,float h)=>new(area.Position+new Vector2(x,y)*zoom,new Vector2(w,h)*zoom);
            if(roads!=null&&roads.Count>0){
                foreach(var road in roads){
                    var r=R(road.Position.X,road.Position.Y,road.Width,road.Height);
                    canvas.DrawRect(r,new Color(road.Kind=="square"?"948467":"635b46"));
                    if(road.Kind=="square"){
                        // Plaza paving is laid in alternating blocks rather than road strips.
                        Tile(canvas,"plaza",r.Grow(-2*zoom),zoom);
                        canvas.DrawRect(r,new Color("aa9879"),false,Math.Max(1,zoom));
                    }else Tile(canvas,"road",r.Grow(-zoom),zoom);
                }
                return;
            }
            for(int y=64;y<height;y+=70)
            {
                canvas.DrawRect(R(0,y-8,width,16),new Color("635b46"));
                Tile(canvas,"road",R(0,y-6,width,12),zoom);
            }
            for(int x=6;x<width;x+=78)
            {
                canvas.DrawRect(R(x-6,0,12,height),new Color("635b46"));
                Tile(canvas,"road",R(x-4,0,8,height),zoom);
            }
        }
    }
}
