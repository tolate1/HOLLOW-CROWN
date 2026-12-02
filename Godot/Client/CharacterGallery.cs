using Godot;
using System;

namespace HollowCrown.Client
{
    // Diagnostic-only contact sheet using the very same imported textures and draw path as gameplay.
    public partial class CharacterGallery : Control
    {
        public DistrictArt Art { get; set; }
        public int RoleCount=>CharacterVisual.Roles.Length;
        static readonly string[] Labels={"земледелец","земледелец II","кузнец","пекарь","уборщик","стражник","писарь","торговец","торговец II","лекарь","лесоруб","каменотёс","священник","горожанин","горожанин II","ребёнок","пожилой","герой"};
        static readonly (string Label,int Dir,int Frame)[] Poses={("front",3,0),("right",0,3),("left",1,7),("back",2,4),("step",3,6),("work",0,11)};
        public override void _Draw()
        {
            if(Art==null||Size.X<1||Size.Y<1)return;
            var font=ThemeDB.FallbackFont;
            DrawRect(new Rect2(Vector2.Zero,Size),new Color("1e211e"));
            float gutter=12,top=65,bottom=18;
            float cellW=(Size.X-gutter*4)/3,cellH=(Size.Y-top-bottom-gutter*5)/6;
            DrawString(font,new Vector2(18,30),"HOLLOW CROWN / CHARACTER CONTACT SHEET",HorizontalAlignment.Left,-1,22,new Color("dfd5bc"));
            DrawString(font,new Vector2(18,49),"Native atlas sampling / 18 sheets / front, side, back, gait and work",HorizontalAlignment.Left,-1,13,new Color("a6ad9e"));
            for(int i=0;i<RoleCount;i++)
            {
                var role=CharacterVisual.Roles[i];
                float x=gutter+(i%3)*(cellW+gutter),y=top+(i/3)*(cellH+gutter);
                DrawRect(new Rect2(x,y,cellW,cellH),new Color("292e29"));
                DrawRect(new Rect2(x,y,cellW,cellH),new Color("41483e"),false,1);
                DrawString(font,new Vector2(x+9,y+16),Labels[i]+" / "+role,HorizontalAlignment.Left,-1,12,new Color("d8cbb1"));
                float step=(cellW-12)/Poses.Length;
                float h=Math.Max(12,Math.Min(cellH-38,step*.98f*56/40));
                float w=h*40/56;
                for(int p=0;p<Poses.Length;p++)
                {
                    float cx=x+6+step*(p+.5f);
                    var sample=Poses[p];
                    Art.DrawAuditSample(this,role,new Rect2(cx-w/2,y+20,w,h),sample.Dir,sample.Frame);
                    DrawString(font,new Vector2(cx-step/2,y+cellH-5),sample.Label,HorizontalAlignment.Center,step,10,new Color("9fa797"));
                }
            }
        }
        public override void _Notification(int what)
        {
            if(what==NotificationResized)QueueRedraw();
        }
    }
}
