"use client";

import {
  Box,
  VStack,
  HStack,
  Text,
  IconButton,
  Image,
  Link,
  Button,
  Icon,
} from "@chakra-ui/react";
import { X, Plus } from "lucide-react";
import { useEffect, useRef } from "react";
import { useAccount } from "wagmi";

interface MobileSideMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileSideMenu = ({ isOpen, onClose }: MobileSideMenuProps) => {
  const { isConnected } = useAccount();
  const pendingAddToken = useRef(false);

  const addTokenToWallet = async () => {
    if (!window.ethereum) {
      alert("Please install MetaMask or another Web3 wallet");
      return;
    }

    try {
      // Always use mainnet WAND token address
      const WAND_TOKEN_ADDRESS = "0xCdEd5a69E9F23d59B5F636Db081AAc400b7EF3C9";

      const wasAdded = await window.ethereum.request({
        method: "wallet_watchAsset",
        params: {
          type: "ERC20",
          options: {
            address: WAND_TOKEN_ADDRESS,
            symbol: "WAND",
            decimals: 18,
            image: "https://wandly.xyz/icons/brand/wandly_logo_backup.svg",
          },
        },
      });

      if (wasAdded) {
        console.log("WAND token added to wallet");
      }
      pendingAddToken.current = false;
    } catch (error) {
      console.error("Failed to add token:", error);
      pendingAddToken.current = false;
    }
  };

  const handleAddTokenToWallet = () => {
    if (!isConnected) {
      // Mark that we want to add token after connection
      pendingAddToken.current = true;
      // Close the menu so user can see and click the Connect Wallet button
      onClose();
      // The user will need to connect their wallet first
      // We'll add the token automatically after connection
      return;
    }

    addTokenToWallet();
  };

  // Auto-add token after connection if it was pending
  useEffect(() => {
    if (isConnected && pendingAddToken.current) {
      addTokenToWallet();
    }
  }, [isConnected]);

  // Close on ESC key
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      {/* Background Overlay */}
      <Box
        position="fixed"
        top={0}
        left={0}
        right={0}
        bottom={0}
        w="100vw"
        h="100vh"
        bg="black"
        opacity={0.9}
        backdropFilter="blur(20px)"
        zIndex={1299}
        display={{ base: "block", lg: "none" }}
        transform={isOpen ? "translateX(0)" : "translateX(-100%)"}
        transition="transform 0.3s ease-in-out"
        onClick={onClose}
      />

      {/* Full Screen Menu */}
      <Box
        position="fixed"
        top={0}
        left={0}
        right={0}
        bg="bg.canvas/80"
        backdropFilter="blur(12px)"
        borderBottomWidth="2px"
        borderColor="border.subtle"
        borderBottomRadius="16px"
        zIndex={1300}
        display={{ base: "block", lg: "none" }}
        transform={isOpen ? "translateX(0)" : "translateX(-100%)"}
        transition="transform 0.3s ease-in-out"
        minH="auto"
        maxH="100vh"
        w="100vw"
        onClick={(e) => {
          // Close menu if clicking on the background (not on content)
          if (e.target === e.currentTarget) {
            onClose();
          }
        }}
      >
        {/* Header - matches MobileHeader height exactly */}
        <Box borderBottomWidth="1px" borderColor="border.subtle" px={4} py={4}>
          <HStack justify="space-between" align="center">
            <Image
              src="/icons/brand/wandly_logo_backup.svg"
              alt="Wandly"
              height="48px"
              width="auto"
            />
            <IconButton
              variant="ghost"
              size="md"
              color="fg.muted"
              _hover={{ bg: "bg.subtle" }}
              onClick={onClose}
              borderRadius="8px"
            >
              <X size={20} />
            </IconButton>
          </HStack>
        </Box>

        {/* Body */}
        <Box p={6} display="flex" alignItems="flex-start" justifyContent="flex-start" pt={8} pb={6}>
          <VStack align="stretch" gap={6} w="full" maxW="300px">

            {/* WAND Buttons */}
            <VStack w="full" gap={3}>
              {/* Buy $WAND Button */}
              <Box w="full">
                <Link
                  href="https://pancakeswap.finance/swap?inputCurrency=BNB&outputCurrency=0xCdEd5a69E9F23d59B5F636Db081AAc400b7EF3C9"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ textDecoration: 'none', display: 'block', width: '100%' }}
                >
                  <Button
                    size="md"
                    w="100%"
                    bg="transparent"
                    border="1px solid"
                    borderColor="teal.700"
                    color="teal.500"
                    _hover={{ bg: "teal.700/10", borderColor: "teal.500" }}
                    borderRadius="full"
                    className="coconat-demi"
                  >
                    <Text fontSize="sm">Buy $WAND</Text>
                  </Button>
                </Link>
              </Box>

              {/* Add WAND to Wallet Button */}
              <Box w="full">
                <Button
                  onClick={handleAddTokenToWallet}
                  size="md"
                  variant="outline"
                  width="full"
                  borderColor="teal.700"
                  color="teal.500"
                  _hover={{ bg: "teal.700/10", borderColor: "teal.500" }}
                  borderRadius="full"
                  className="coconat-demi"
                >
                  <HStack gap={2}>
                    <Icon fontSize="sm">
                      <Plus size={16} />
                    </Icon>
                    <Text fontSize="sm">Add $WAND to Wallet</Text>
                  </HStack>
                </Button>
              </Box>
            </VStack>

            {/* Social Links */}
            <VStack align="stretch" gap={3} w="full">
              <Text
                fontSize="md"
                color="teal.500"
                textAlign="start"
                className="coconat-demi"
                lineHeight="1.4"
              >
                Join our community!
              </Text>
              <Text
                fontSize="xs"
                color="gray.300"
                textAlign="start"
                className="coconat-regular-text"
                lineHeight="1.5"
              >
                Get exclusive insights and shape the future of Wandly.
              </Text>
              <HStack justify="start" gap={3}>
                <Link
                  href="https://x.com/wandly_xyz?utm_source=wandly&utm_medium=mobile_menu&utm_campaign=social_links"
                  target="_blank"
                  rel="noopener noreferrer"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  w="32px"
                  h="32px"
                  color="fg.muted"
                  _hover={{ bg: "teal.500/20", color: "teal.500" }}
                  borderRadius="6px"
                  cursor="pointer"
                  transition="all 0.2s"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </Link>

                <Link
                  href="https://discord.gg/hMa3c4Kbux?utm_source=wandly&utm_medium=mobile_menu&utm_campaign=discord_community"
                  target="_blank"
                  rel="noopener noreferrer"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  w="32px"
                  h="32px"
                  color="fg.muted"
                  _hover={{ bg: "teal.500/20", color: "teal.500" }}
                  borderRadius="6px"
                  cursor="pointer"
                  transition="all 0.2s"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515a.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0a12.64 12.64 0 0 0-.617-1.25a.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057a19.9 19.9 0 0 0 5.993 3.03a.078.078 0 0 0 .084-.028a14.09 14.09 0 0 0 1.226-1.994a.076.076 0 0 0-.041-.106a13.107 13.107 0 0 1-1.872-.892a.077.077 0 0 1-.008-.128a10.2 10.2 0 0 0 .372-.292a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127a12.299 12.299 0 0 1-1.873.892a.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028a19.839 19.839 0 0 0 6.002-3.03a.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.956-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.955-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.946 2.418-2.157 2.418z" />
                  </svg>
                </Link>

                <Link
                  href="https://t.me/wandlyxyz?utm_source=wandly&utm_medium=mobile_menu&utm_campaign=telegram_channel"
                  target="_blank"
                  rel="noopener noreferrer"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  w="32px"
                  h="32px"
                  color="fg.muted"
                  _hover={{ bg: "teal.500/20", color: "teal.500" }}
                  borderRadius="6px"
                  cursor="pointer"
                  transition="all 0.2s"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
                  </svg>
                </Link>

                <Link
                  href="https://zealy.io/cw/wandly/invite/xxAbN_hZlbDEdfyhfhdg9?utm_source=wandly&utm_medium=mobile_menu&utm_campaign=zealy_invite"
                  target="_blank"
                  rel="noopener noreferrer"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  w="32px"
                  h="32px"
                  color="fg.muted"
                  _hover={{ bg: "teal.500/20", color: "teal.500" }}
                  borderRadius="6px"
                  cursor="pointer"
                  transition="all 0.2s"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 133 133"
                    fill="none"
                  >
                    <path fillRule="evenodd" clipRule="evenodd" d="M8.50948 14.6266L3.499 14.3611L3.47631 19.4213L3.47375 20.4764C3.47228 21.2977 3.4703 22.7163 3.46831 25.1061C3.46428 29.8855 3.46031 38.5527 3.46031 54.1061V56.1039L9.39708 62.0915C7.04637 63.5833 4.68461 65.0576 2.31196 66.5148L0.0186033 67.9232L0 101.28L27.3834 128.915L29.1816 129.033C62.7818 131.247 97.3384 128.791 129.715 117.526L132.938 116.405V76.3216L125.933 69.2573C127.127 68.069 128.318 66.871 129.5 65.6651L130.881 64.2555V62.2736C130.881 60.9055 130.885 53.7414 130.889 46.9159L130.898 31.611L102.694 3.16522L99.8864 4.11374C70.736 13.9623 39.4716 16.2658 8.50948 14.6266ZM101.405 8.68718L126.115 33.6077C126.115 33.6077 126.099 59.5339 126.099 62.2736C124.924 63.4716 123.74 64.6639 122.552 65.8466C121.414 66.9793 120.272 68.1041 119.131 69.2182L128.155 78.3193V112.966C96.5573 123.961 62.6786 126.407 29.493 124.22L4.7836 99.284L4.79953 70.634C7.50163 68.9748 10.1901 67.293 12.8647 65.5885C14.2448 64.7087 15.6209 63.8233 16.9936 62.9316L8.24277 54.1061C8.24277 37.5975 8.24731 28.8486 8.25151 24.2728C8.25525 20.2268 8.25877 19.4429 8.25877 19.4429C9.85131 19.5274 11.4455 19.6017 13.0405 19.6647C42.833 20.8473 73.0242 18.2761 101.405 8.68718Z" fill="currentColor" />
                    <path fillRule="evenodd" clipRule="evenodd" d="M101.405 8.68707C71.5046 18.7894 39.5941 21.1026 8.25838 19.4429C8.25838 19.4429 8.24244 23.0011 8.24244 54.1061L16.993 62.9316C12.9611 65.5511 8.89571 68.1183 4.79914 70.634L4.7832 99.284L29.4924 124.22C62.6786 126.407 96.5568 123.961 128.155 112.966V78.3193L119.131 69.2182C121.462 66.9408 123.799 64.6191 126.099 62.2736C126.099 59.5339 126.114 33.6071 126.114 33.6071L101.405 8.68707ZM116.533 60.1034V46.2126L116.517 46.1961C94.9963 52.2575 73.4752 54.5565 51.954 54.5565C48.798 54.5565 45.6572 54.5083 42.5006 54.4119V69.782C45.689 69.8784 48.8615 69.9266 52.0499 69.9266C63.129 69.9266 74.2086 69.3157 85.2882 67.8846C69.8886 80.3772 54.4731 91.2935 39.0575 101.181V115.072C43.3617 115.249 47.6658 115.346 51.9699 115.346C74.1768 115.346 96.3832 112.886 118.606 106.391V91.0207C102.489 95.715 86.404 98.3033 70.3032 99.381C85.7023 87.8533 101.118 74.9268 116.533 60.1034Z" fill="rgba(17, 24, 28, 0.95)" />
                    <path d="M116.534 46.2126V60.1034C101.119 74.9267 85.7034 87.8533 70.3038 99.381C86.4045 98.3038 102.49 95.715 118.607 91.0207C118.607 96.1495 118.607 101.262 118.607 106.391C96.3843 112.886 74.1774 115.346 51.971 115.346C47.6669 115.346 43.3628 115.249 39.0581 115.073V101.181C54.4736 91.2941 69.8892 80.3772 85.2888 67.8852C74.2097 69.3157 63.1301 69.9266 52.0504 69.9266C48.8621 69.9266 45.6901 69.8784 42.5017 69.782C42.5017 64.6531 42.5017 59.5407 42.5017 54.4118C45.6578 54.5083 48.7985 54.5565 51.9551 54.5565C73.4763 54.5565 94.9975 52.2575 116.519 46.1961L116.534 46.2126Z" fill="currentColor" />
                  </svg>
                </Link>

                <Link
                  href="https://mirror.xyz/0x5bA89322c86c6fCe9a151E39fA26B3A9f6bCb023?utm_source=wandly&utm_medium=mobile_menu&utm_campaign=mirror_blog"
                  target="_blank"
                  rel="noopener noreferrer"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  w="32px"
                  h="32px"
                  color="fg.muted"
                  _hover={{ bg: "teal.500/20", color: "teal.500" }}
                  borderRadius="6px"
                  cursor="pointer"
                  transition="all 0.2s"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 19 24"
                    fill="currentColor"
                  >
                    <path d="M18.6164 9.6C18.616 9.6 18.6155 9.59982 18.6152 9.59949C18.6149 9.59916 18.6147 9.59872 18.6147 9.59825C18.617 9.51258 18.6182 9.42662 18.6182 9.34051C18.6182 4.18196 14.4503 0 9.30909 0C4.16785 0 0 4.18182 0 9.34051C0 9.42676 0.00116364 9.51258 0.00349091 9.59825C0.00349091 9.59872 0.00330701 9.59916 0.00297968 9.59949C0.00265234 9.59982 0.00220838 9.6 0.00174545 9.6C0.00128253 9.6 0.000838568 9.60018 0.000511232 9.60051C0.000183896 9.60084 0 9.60128 0 9.60175L0 23.0919C0 23.5935 0.405236 24 0.905018 24H17.7132C18.2129 24 18.6182 23.5935 18.6182 23.0919V9.60175C18.6182 9.60128 18.618 9.60084 18.6177 9.60051C18.6173 9.60018 18.6169 9.6 18.6164 9.6Z" />
                  </svg>
                </Link>
              </HStack>
            </VStack>

            {/* Footer Copyright */}
            <Text fontSize="xs" color="gray.800" textAlign="left" mt={4} className="coconat-regular-text">
              © 2025 Wandly - Your Prediction Wand
            </Text>
          </VStack>
        </Box>
      </Box>
    </>
  );
};