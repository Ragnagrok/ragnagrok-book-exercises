// Chapter 31's levels, written for this book. sokoban.test.ts checks that each one is read
// without errors and that it can be solved (and in how many moves, at least).

// #region levels
export const firstLevel = `
#######
#     #
# $.  #
#  @  #
#######
`;

export const secondLevel = `
########
#   #  #
# $   .#
#  $#  #
#. @   #
########
`;

export const thirdLevel = `
  #####
###   #
# $ # #
# .@$ ##
## . $.#
 #     #
 #######
`;
// #endregion

export const levels: readonly string[] = [firstLevel, secondLevel, thirdLevel];
