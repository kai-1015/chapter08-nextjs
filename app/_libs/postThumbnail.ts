import { supabase } from "@/app/_libs/supabase";

// 画像キーからサムネイル画像の公開URLを生成する
export const getPostThumbnailUrl = (
  thumbnailImageKey: string,
): string => {
  const { data } = supabase.storage
    .from("post_thumbnail")
    .getPublicUrl(thumbnailImageKey);

  return data.publicUrl;
};