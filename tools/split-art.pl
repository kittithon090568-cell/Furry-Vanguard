# แยกภาพที่ฝังใน art/*.js ออกเป็นไฟล์ภาพจริง ให้หน้าเว็บโหลดพร้อมกันหลายไฟล์และจำไว้ในเครื่องได้
# เปิดจากไฟล์ในเครื่อง (file://) เบราว์เซอร์ไม่ยอมให้ใช้ไฟล์ภาพเป็นพื้นผิว 3D จึงยังต้องเก็บ .js เดิมไว้
# ใช้: perl tools/split-art.pl   (รันจากโฟลเดอร์เกม)
use strict; use warnings; use MIME::Base64;
sub rd { open my $h, '<:raw', $_[0] or die "$_[0]: $!"; local $/; my $s = <$h>; $s }
sub wr { open my $h, '>:raw', $_[0] or die "$_[0]: $!"; print $h $_[1]; close $h }
my %x = (jpeg => 'jpg', webp => 'webp', png => 'png'); mkdir "art/$_" for qw(sheet prop);
for my $f (glob 'art/sheets-*.js') { my $s = rd($f); my $n = 0; while ($s =~ /"([A-Z0-9-]+)":"data:image\/webp;base64,([^"]+)"/g) { wr("art/sheet/$1.webp", decode_base64($2)); $n++ } print "$f $n\n" }
for my $f ('art/props.js', 'art/props2.js', glob 'art/boss-*.js') {
  next if $f =~ /\.web\.js$/; my $s = rd($f); (my $b = $f) =~ s{art/(.*)\.js$}{$1}; my $n = 0;
  $s =~ s{"data:image/(\w+);base64,([^"]+)"}{ my $p = sprintf 'art/prop/%s-%02d.%s', $b, $n++, $x{$1}; wr($p, decode_base64($2)); "\"$p\"" }ge; wr("art/$b.web.js", $s); print "$b $n ", length $s, "\n";
}
