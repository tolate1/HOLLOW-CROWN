using Godot;
namespace HollowCrown.Client
{
    public static class ChronicleTheme
    {
        public static Color C(string value)=>new(value);
        public static StyleBoxFlat Surface(string fill,string border,int radius=5,int pad=8)
        {
            var s=new StyleBoxFlat{BgColor=C(fill),BorderColor=C(border),ContentMarginLeft=pad,ContentMarginRight=pad,ContentMarginTop=pad,ContentMarginBottom=pad};
            s.SetCornerRadiusAll(radius);s.SetBorderWidthAll(1);return s;
        }
        public static Theme Create()
        {
            var t=new Theme{DefaultFontSize=14};
            t.SetColor("font_color","Label",C("ddd4be"));
            foreach(var type in new[]{"Button","OptionButton","LineEdit"}){
                t.SetColor("font_color",type,C("ded4bd"));t.SetColor("font_hover_color",type,C("f1e4c9"));
                t.SetColor("font_pressed_color",type,C("f4d9a2"));t.SetColor("font_disabled_color",type,C("77776e"));
                t.SetStylebox("normal",type,Surface("2b302b","494d40",4,9));
                t.SetStylebox("hover",type,Surface("363d32","858164",4,9));
                t.SetStylebox("pressed",type,Surface("474b37","b0a078",4,9));
                t.SetStylebox("disabled",type,Surface("222722","353b32",4,9));
                var focus=Surface("2b302b","c1ae81",4,0);focus.DrawCenter=false;focus.SetBorderWidthAll(2);
                t.SetStylebox("focus",type,focus);
            }
            t.SetStylebox("panel","PanelContainer",Surface("252b25","42493c",6,10));
            t.SetStylebox("panel","PopupMenu",Surface("252b25","696b55",5,7));
            t.SetStylebox("hover","PopupMenu",Surface("3c4437","3c4437",3,6));
            t.SetColor("font_color","PopupMenu",C("e2d7be"));
            t.SetColor("font_hover_color","PopupMenu",C("f3e5c7"));
            t.SetConstant("v_separation","PopupMenu",8);
            t.SetStylebox("background","ProgressBar",Surface("1c211d","333b32",3,0));
            t.SetStylebox("fill","ProgressBar",Surface("a2a57a","a2a57a",3,0));
            t.SetStylebox("scroll","VScrollBar",Surface("202620","202620",3,0));
            t.SetStylebox("grabber","VScrollBar",Surface("59604d","59604d",3,0));
            t.SetStylebox("grabber_highlight","VScrollBar",Surface("777d65","777d65",3,0));
            t.SetStylebox("grabber_pressed","VScrollBar",Surface("918b70","918b70",3,0));
            return t;
        }
    }
}
